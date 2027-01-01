/**
 * ink.js
 * Handwriting on the screen (Apple Pencil, another stylus, or a finger).
 *
 * A page is a list of strokes on a 1200 x 1600 sheet. When you tap Done it is
 * drawn to a picture and kept exactly like a photo of a handwritten page (see
 * photos.js and sync.js), with its strokes beside it so you can keep writing
 * on it later. Until then the strokes are saved here as a draft after every
 * stroke, so closing the app never loses a page.
 */

export const PAGE_W = 1200;
export const PAGE_H = 1600;
const LINE_GAP = 64;
const INK = '#1f2b3a';
const PAPER = '#fffdf8';
const RULE = '#cfdde8';

/** Pages written in the app have ids that start with this; photos don't. */
export const INK_PREFIX = 'ink-';
export const isInk = (id) => String(id).startsWith(INK_PREFIX);

/* ---------- strokes: { w: width, p: [x, y, pressure 0-20, ...] } ---------- */

/** Pack strokes small: tenths of a unit, each point relative to the last. */
export function packStrokes(strokes) {
  return strokes.map(({ w, p }) => {
    const d = [];
    let px = 0;
    let py = 0;
    for (let i = 0; i < p.length; i += 3) {
      const x = Math.round(p[i] * 10);
      const y = Math.round(p[i + 1] * 10);
      d.push(x - px, y - py, p[i + 2]);
      px = x;
      py = y;
    }
    return { w, d };
  });
}

export function unpackStrokes(packed) {
  if (!Array.isArray(packed)) return [];
  return packed.filter((s) => s && Array.isArray(s.d) && s.d.length >= 3).map(({ w, d }) => {
    const p = [];
    let x = 0;
    let y = 0;
    for (let i = 0; i + 2 < d.length; i += 3) {
      x += d[i];
      y += d[i + 1];
      p.push(x / 10, y / 10, d[i + 2]);
    }
    return { w: Number(w) || 4, p };
  });
}

/** Does a stroke pass within r of (x, y)? Used by the eraser. */
export function strokeHit({ p }, x, y, r) {
  for (let i = 0; i < p.length; i += 3) {
    const ax = p[i];
    const ay = p[i + 1];
    const last = i + 3 >= p.length;
    const dx = last ? 0 : p[i + 3] - ax;
    const dy = last ? 0 : p[i + 4] - ay;
    const len = dx * dx + dy * dy;
    const t = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
    if (Math.hypot(ax + t * dx - x, ay + t * dy - y) <= r) return true;
  }
  return false;
}

/* ---------- drawing (the context is scaled so 1 unit = 1 page unit) ---------- */

export function drawPaper(ctx) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let y = LINE_GAP * 2; y < PAGE_H - LINE_GAP / 2; y += LINE_GAP) {
    ctx.moveTo(0, y);
    ctx.lineTo(PAGE_W, y);
  }
  ctx.stroke();
}

/** Draw a stroke's points from index `from`; `end` also draws the last bit. */
export function drawStroke(ctx, { w, p }, from = 0, end = true) {
  const n = p.length / 3;
  const width = (i) => w * (0.55 + p[i * 3 + 2] / 22);
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (n === 1) {
    if (!end) return;
    ctx.beginPath();
    ctx.arc(p[0], p[1], Math.max(width(0) * 0.6, 1.5), 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const mid = (i) => [(p[i * 3] + p[i * 3 + 3]) / 2, (p[i * 3 + 1] + p[i * 3 + 4]) / 2];
  for (let i = Math.max(from, 1); i < n; i += 1) {
    const a = i === 1 ? [p[0], p[1]] : mid(i - 2);
    const b = mid(i - 1);
    ctx.lineWidth = width(i - 1);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(p[i * 3 - 3], p[i * 3 - 2], b[0], b[1]);
    ctx.stroke();
  }
  if (end) {
    const a = mid(n - 2);
    ctx.lineWidth = width(n - 1);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(p[n * 3 - 3], p[n * 3 - 2]);
    ctx.stroke();
  }
}

/** The finished page as a JPEG Blob. */
export function pageImage(strokes) {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d');
  drawPaper(ctx);
  strokes.forEach((s) => drawStroke(ctx, s));
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The page couldn’t be saved. Try Done again.'))), 'image/jpeg', 0.85));
}

/* ---------- drafts (pages not finished yet), on this device only ---------- */

let dbPromise = null;

function run(mode, fn) {
  dbPromise ||= new Promise((resolve, reject) => {
    const req = indexedDB.open('safe-and-seen-ink', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('drafts', { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise.then((d) => new Promise((resolve, reject) => {
    const tx = d.transaction('drafts', mode);
    const req = fn(tx.objectStore('drafts'));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  }));
}

export const NEW_PAGE = 'new';
/** `id` is NEW_PAGE, or the id of the saved page being written on again. */
export const saveDraft = (id, strokes) => run('readwrite', (s) => s.put({ id, strokes: packStrokes(strokes) }));
export const dropDraft = (id) => run('readwrite', (s) => s.delete(id));
export const getDraft = (id) => run('readonly', (s) => s.get(id)).then((r) => (r ? unpackStrokes(r.strokes) : null));
