/**
 * photos.js
 * Photos of handwritten journal pages.
 *
 * Images are too big for localStorage, so they live in IndexedDB on this
 * device, made smaller first (1400 pixels on the long side, still sharp
 * enough to read handwriting: usually 150 to 300 KB a page). The
 * journal itself only records each photo's id, time and typed text.
 *
 * With cloud sync on, each photo is also encrypted with your passphrase key
 * and stored next to your encrypted journal (see sync.js), so it can come
 * back on a new phone. Nobody without the passphrase can see it.
 */

const DB_NAME = 'safe-and-seen-photos';
const STORE = 'photos';
const MAX_SIDE = 1400;
const QUALITY = 0.7;

let dbPromise = null;

function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function run(mode, fn) {
  return db().then((d) => new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, mode);
    const result = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(result?.result ?? result);
    tx.onerror = () => reject(tx.error);
  }));
}

export function photosAvailable() {
  return 'indexedDB' in globalThis;
}

/**
 * Save an image Blob. `uploaded` says whether the cloud already has it;
 * `saved` is when it was last put on this phone (to clear old copies);
 * `ink` is the strokes of a page written in the app (see ink.js).
 */
export function putPhoto(id, blob, uploaded = false, saved = Date.now(), ink = undefined) {
  return run('readwrite', (s) => s.put({ id, blob, uploaded, saved, ...(ink ? { ink } : {}) }));
}

/** The stored record { id, blob, uploaded, saved }, or undefined. */
export function getPhoto(id) {
  return run('readonly', (s) => s.get(id));
}

export function deletePhoto(id) {
  return run('readwrite', (s) => s.delete(id));
}

export function markUploaded(id) {
  return getPhoto(id).then((rec) => (rec ? putPhoto(id, rec.blob, true, rec.saved, rec.ink) : undefined));
}

/** Every stored record (used by sync to find photos still to upload). */
export function allPhotos() {
  return run('readonly', (s) => s.getAll());
}

/** How much space photos take on this phone: { count, bytes, inCloud }. */
export async function photoUsage() {
  if (!photosAvailable()) return { count: 0, bytes: 0, inCloud: 0 };
  const all = await allPhotos().catch(() => []);
  return {
    count: all.length,
    bytes: all.reduce((n, r) => n + (r.blob?.size || 0), 0),
    inCloud: all.filter((r) => r.uploaded).length,
  };
}

/** Shrink a photo from the camera or library into a JPEG Blob. */
export async function compress(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode(); // browsers apply the photo's rotation (EXIF) here
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(img, 0, 0, w, h);
    return await new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not read that photo.'))), 'image/jpeg', QUALITY));
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Blob <-> base64 (for encrypting and sending to the cloud). */
export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export function base64ToBlob(b64, type = 'image/jpeg') {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new Blob([bytes], { type });
}
