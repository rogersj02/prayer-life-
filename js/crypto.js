/**
 * crypto.js
 * Locks and unlocks the journal with your passphrase, using the browser's
 * built-in Web Crypto (no libraries).
 *
 * From one passphrase we derive 64 bytes with PBKDF2-SHA-256:
 *   - the first 32 bytes are the AES-256-GCM key that encrypts the journal
 *   - the last 32 bytes are an access token for the cloud copy
 * The key never leaves the phone. The server only ever sees the token and
 * the encrypted text, so it cannot read the journal.
 */

const ITERATIONS = 600000; // slow on purpose: makes guessing passphrases expensive
const SALT = 'safe-and-seen/cloud-vault/v1';
const enc = new TextEncoder();
const dec = new TextDecoder();

function toB64url(bytes) {
  let s = '';
  bytes.forEach((b) => { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(text) {
  const s = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

/** Is Web Crypto available? (It needs HTTPS or localhost.) */
export function cryptoAvailable() {
  return Boolean(globalThis.crypto?.subtle);
}

/**
 * Turn a passphrase into { key, token }, both base64url strings.
 * Takes a second or two on a phone.
 */
export async function deriveSecrets(passphrase) {
  const material = await crypto.subtle.importKey(
    'raw', enc.encode(passphrase.normalize('NFKC')), 'PBKDF2', false, ['deriveBits'],
  );
  const bits = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(SALT), iterations: ITERATIONS },
    material,
    512,
  ));
  return { key: toB64url(bits.slice(0, 32)), token: toB64url(bits.slice(32)) };
}

async function aesKey(keyB64) {
  return crypto.subtle.importKey('raw', fromB64url(keyB64), 'AES-GCM', false, ['encrypt', 'decrypt']);
}

/** Encrypt any JSON-able value into the envelope the server stores. */
export async function seal(value, keyB64) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(keyB64), enc.encode(JSON.stringify(value)));
  return { v: 1, iv: toB64url(iv), ct: toB64url(new Uint8Array(ct)) };
}

/** Decrypt an envelope back into its value. Throws if the key is wrong. */
export async function open(envelope, keyB64) {
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromB64url(envelope.iv) }, await aesKey(keyB64), fromB64url(envelope.ct),
  );
  return JSON.parse(dec.decode(plain));
}
