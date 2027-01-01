/**
 * sync.js
 * Optional private cloud sync.
 *
 * Your journal is encrypted on this device (crypto.js) and only the
 * encrypted copy is sent to /api/vault on the app's Netlify site. The
 * passphrase never leaves the device, and neither does the key made from it.
 *
 * How a sync works:
 *   1. download the encrypted copy (if there is one) and decrypt it here
 *   2. merge it into this device (store.mergeSnapshot: newest change wins)
 *   3. if this device has anything newer, encrypt and upload the result,
 *      only if nobody else uploaded in between (If-Match); otherwise repeat
 *
 * It runs when the app opens or comes back to the front, when you go back
 * online, and a few seconds after each change.
 */

import { deriveSecrets, seal, open, cryptoAvailable } from './crypto.js';
import { subscribe, syncSnapshot, mergeSnapshot, allPageIds, removedIds } from './store.js';
import {
  allPhotos, base64ToBlob, blobToBase64, deletePhoto, getPhoto, markUploaded, photosAvailable, putPhoto,
} from './photos.js';

const SYNC_KEY = 'safe-and-seen:sync';
const ENDPOINT = '/api/vault';

let config = loadConfig();           // { key, token, etag, lastSync } or null
let status = { state: config ? 'idle' : 'off', message: '' };
let running = null;                  // the sync in progress, if any
let again = false;                   // a change arrived during a sync
let timer = null;
const statusListeners = new Set();
let onRemoteChange = () => {};

function loadConfig() {
  try {
    const c = JSON.parse(localStorage.getItem(SYNC_KEY) || 'null');
    return c?.key && c?.token ? c : null;
  } catch {
    return null;
  }
}

function saveConfig() {
  try {
    if (config) localStorage.setItem(SYNC_KEY, JSON.stringify(config));
    else localStorage.removeItem(SYNC_KEY);
  } catch { /* storage full or blocked: sync still works this session */ }
}

function setStatus(state, message = '') {
  status = { state, message };
  statusListeners.forEach((fn) => fn(getSyncStatus()));
}

/** Current state for the settings screen. */
export function getSyncStatus() {
  return { ...status, enabled: Boolean(config), lastSync: config?.lastSync || null };
}

export function onSyncStatus(fn) {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

/** Can this copy of the app sync at all? (Needs HTTPS and a real web address.) */
export function syncAvailable() {
  const embedded = (() => { try { return window.self !== window.top; } catch { return true; } })();
  return cryptoAvailable() && !embedded && 'fetch' in window;
}

/* ---------- talking to the server ---------- */

class SyncError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

async function request(method, token, { body, etag, path = '' } = {}) {
  const headers = { authorization: `Bearer ${token}` };
  if (body) headers['content-type'] = 'application/json';
  if (etag) {
    headers['x-vault-version'] = etag; // the version the server reads
    headers['if-match'] = etag;
  }
  let res;
  try {
    res = await fetch(ENDPOINT + path, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
  } catch {
    throw new SyncError('offline', 'Offline. Will sync when you’re back online.');
  }
  // A host without the sync function (e.g. GitHub Pages) answers with an HTML page.
  const isOurs = (res.headers.get('content-type') || '').includes('application/json');
  if (!isOurs) throw new SyncError('unavailable', 'Cloud sync isn’t available at this web address.');
  return res;
}

/** The copy's version: Netlify's network rewrites ETag, so the server also sends it as x-vault-version. */
const versionOf = (res) => res.headers.get('x-vault-version') || res.headers.get('etag');

/** Download and decrypt. Returns { data, etag } or null if there is no copy yet. */
async function download(secrets) {
  const res = await request('GET', secrets.token);
  if (res.status === 404) return null;
  if (res.status === 429) throw new SyncError('busy', 'Busy. Will try again shortly.');
  if (!res.ok) throw new SyncError('server', 'The cloud copy couldn’t be reached. Will try again.');
  const envelope = await res.json();
  let data;
  try {
    data = await open(envelope, secrets.key);
  } catch {
    throw new SyncError('locked', 'The cloud copy couldn’t be unlocked with this passphrase.');
  }
  return { data, etag: versionOf(res) || null };
}

/** Encrypt and upload. Returns the new etag, or false if someone uploaded first. */
async function upload(secrets, data, etag) {
  const res = await request('PUT', secrets.token, { body: await seal(data, secrets.key), etag });
  if (res.status === 412) return false;
  if (res.status === 413) throw new SyncError('too_large', 'The journal is too large to sync.');
  if (!res.ok) throw new SyncError('server', 'Couldn’t save to the cloud. Will try again.');
  return versionOf(res) || '';
}

/* ---------- photos of handwritten pages ---------- */

const PHOTOS_PER_SYNC = 8; // keep well under the server's rate limit
const KEEP_PHOTO_DAYS = 30; // after this, a photo safely in the cloud is cleared from the phone

/**
 * Upload photos the cloud doesn't have yet, and delete local photos that
 * were removed on any device. Runs after each journal sync.
 */
async function syncPhotos() {
  if (!photosAvailable()) return;
  const removed = removedIds();
  const records = await allPhotos();
  let sent = 0;
  for (const rec of records) {
    if (removed.has(rec.id)) {
      await deletePhoto(rec.id);
      continue;
    }
    if (rec.uploaded || sent >= PHOTOS_PER_SYNC) continue;
    const body = await seal({ type: rec.blob.type || 'image/jpeg', data: await blobToBase64(rec.blob), ...(rec.ink ? { ink: rec.ink } : {}) }, config.key);
    const res = await request('PUT', config.token, { body, path: `/photos/${rec.id}` });
    if (res.status === 413) continue; // too big to sync; it stays on this phone
    if (!res.ok) throw new SyncError('server', 'Couldn’t save a photo to the cloud. Will try again.');
    await markUploaded(rec.id);
    sent += 1;
  }
  if (sent >= PHOTOS_PER_SYNC) scheduleSync(65000); // more to send: continue in a minute
  await clearPhotos(Date.now() - KEEP_PHOTO_DAYS * 86400000);
}

/**
 * Remove photos from this phone that are safely in the cloud and were last
 * saved or opened before `before` (a time in ms). They download again when
 * opened. Returns how many were cleared.
 */
async function clearPhotos(before) {
  let cleared = 0;
  for (const rec of await allPhotos()) {
    if (!rec.uploaded) continue;
    if (!rec.saved) { await putPhoto(rec.id, rec.blob, true, Date.now(), rec.ink); continue; } // older record: start its clock now
    if (rec.saved < before) { await deletePhoto(rec.id); cleared += 1; }
  }
  return cleared;
}

/** Free up space now: clear every photo the cloud already has. */
export async function freeUpPhotos() {
  if (!config || !photosAvailable()) return 0;
  return clearPhotos(Infinity);
}

/** True when photos older than a month are kept in the cloud instead of the phone. */
export function photosClearOld() {
  return Boolean(config);
}
export { KEEP_PHOTO_DAYS };

/**
 * Get a page photo: from this phone, or (with sync on) from the cloud.
 * Returns a Blob or null.
 */
export async function loadPhoto(id) {
  if (!photosAvailable()) return null;
  const rec = await getPhoto(id).catch(() => null);
  if (rec?.blob) return rec.blob;
  if (!config || !allPageIds().includes(id)) return null;
  try {
    const res = await request('GET', config.token, { path: `/photos/${id}` });
    if (!res.ok) return null;
    const { type, data, ink } = await open(await res.json(), config.key);
    const blob = base64ToBlob(data, type);
    await putPhoto(id, blob, true, Date.now(), ink);
    return blob;
  } catch {
    return null;
  }
}

/** Remove a page photo from this phone and (if synced) the cloud. */
export async function forgetPhoto(id) {
  await deletePhoto(id).catch(() => {});
  if (!config || !syncAvailable()) return;
  try {
    await request('DELETE', config.token, { path: `/photos/${id}` });
  } catch { /* offline: the journal's "removed" list still hides it everywhere */ }
}

/* ---------- syncing ---------- */

async function syncOnce() {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const remote = await download(config);
    if (remote && mergeSnapshot(remote.data)) onRemoteChange();

    const local = syncSnapshot();
    if (remote && JSON.stringify(local) === JSON.stringify(remote.data)) {
      config.etag = remote.etag;
      return;
    }
    const etag = await upload(config, local, remote ? remote.etag : null);
    if (etag !== false) {
      config.etag = etag;
      return;
    }
    // Another device saved in between: loop to fetch theirs and merge again.
  }
  throw new SyncError('busy', 'Another device is saving. Will try again shortly.');
}

/** Sync now. Safe to call often; overlapping calls are combined. */
export async function syncNow() {
  if (!config || !syncAvailable()) return;
  if (running) {
    again = true;
    return running;
  }
  if (!navigator.onLine) {
    setStatus('offline', 'Offline. Will sync when you’re back online.');
    return;
  }
  setStatus('syncing');
  running = (async () => {
    try {
      do {
        again = false;
        await syncOnce();
      } while (again);
      await syncPhotos();
      config.lastSync = Date.now();
      saveConfig();
      setStatus('idle');
    } catch (err) {
      setStatus(err.code === 'offline' ? 'offline' : 'error', err.message || 'Sync didn’t finish. Will try again.');
      if (err.code === 'busy' || err.code === 'server') scheduleSync(30000);
    } finally {
      running = null;
    }
  })();
  return running;
}

function scheduleSync(ms = 2500) {
  clearTimeout(timer);
  timer = setTimeout(syncNow, ms);
}

/* ---------- turning it on and off ---------- */

/**
 * Step 1 of turning sync on: unlock with a passphrase and look for a cloud copy.
 * Returns { found: true } (already synced and merged) or { found: false, secrets }
 * (no copy yet: call createVault(secrets) once the user confirms).
 */
export async function connect(passphrase) {
  const secrets = await deriveSecrets(passphrase);
  const remote = await download(secrets);
  if (!remote) return { found: false, secrets };
  config = { key: secrets.key, token: secrets.token, etag: remote.etag, lastSync: null };
  saveConfig();
  if (mergeSnapshot(remote.data)) onRemoteChange();
  await syncNow();
  return { found: true };
}

/** Step 2 (first device only): start a new cloud copy with this journal. */
export async function createVault(secrets) {
  config = { key: secrets.key, token: secrets.token, etag: null, lastSync: null };
  saveConfig();
  await syncNow();
}

/** Stop syncing on this device. The cloud copy and this device's journal stay. */
export function disconnect() {
  clearTimeout(timer);
  config = null;
  saveConfig();
  setStatus('off');
}

/** Delete the cloud copy for good, then stop syncing. This device keeps its journal. */
export async function deleteCloudCopy() {
  if (!config) return;
  const res = await request('DELETE', config.token);
  if (!res.ok) throw new SyncError('server', 'Couldn’t delete the cloud copy. Try again.');
  disconnect();
}

/* ---------- start-up ---------- */

/**
 * Wire up automatic syncing. `onChange` is called when entries from another
 * device arrive, so the screen can refresh.
 */
export function startSync(onChange) {
  onRemoteChange = onChange;
  if (!syncAvailable()) return;

  // A few seconds after you change something, save it to the cloud.
  subscribe((_state, source) => {
    if (config && source === 'edit') scheduleSync();
  });
  window.addEventListener('online', () => syncNow());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncNow();
  });
  if (config) syncNow();
}
