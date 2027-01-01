/**
 * views/ink.js — a full-screen sheet of lined paper to write on by hand.
 * The Pencil writes and a finger scrolls (or writes too, if you turn that on).
 * Done files the page with the entry; Next page does too, and gives a new one.
 */

import {
  INK_PREFIX, NEW_PAGE, PAGE_H, PAGE_W, drawPaper, drawStroke, dropDraft, getDraft, packStrokes, pageImage,
  saveDraft, strokeHit, unpackStrokes,
} from '../ink.js';
import { addPage, findItem, newId, replacePage, setPage } from '../store.js';
import { getPhoto, putPhoto } from '../photos.js';
import { forgetPhoto, loadPhoto, syncNow } from '../sync.js';
import { toast } from '../dom.js';

const FINGER_KEY = 'safe-and-seen:ink-finger';
const SIZES = [['Fine', 3.2], ['Medium', 4.8], ['Bold', 7.5]];
const ERASER = 16;
let opening = false;

/** Is a page being written right now? (The screen behind shouldn't be redrawn.) */
export const inkOpen = () => opening || Boolean(document.querySelector('dialog.ink-sheet'));

/** On an iPad a finger scrolls until you say otherwise; elsewhere it writes. */
function fingerWrites() {
  let saved = null;
  try { saved = localStorage.getItem(FINGER_KEY); } catch { /* blocked: use the default */ }
  if (saved) return saved === 'yes';
  return !(/iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1));
}

/**
 * Open the paper.
 * @param {{ date?: string, entryId?: () => string, pageId?: string, onSaved?: Function }} options
 *   pageId = a saved handwritten page to keep writing on
 */
export async function openInk({ date, entryId = () => '', pageId = '', onSaved = () => {} }) {
  if (inkOpen()) return;
  opening = true;
  try {
    let strokes = await getDraft(pageId || NEW_PAGE).catch(() => null);
    if (pageId && !strokes) {
      await loadPhoto(pageId); // brings it back from the cloud if it was cleared here
      const rec = await getPhoto(pageId).catch(() => null);
      if (!rec?.ink) {
        toast('That page isn’t on this device yet. Try again when you’re online.');
        return;
      }
      strokes = unpackStrokes(rec.ink);
    }
    sheet({ date, entryId, pageId, onSaved, strokes: strokes || [] });
  } finally {
    opening = false;
  }
}

function sheet({ date, entryId, pageId, onSaved, strokes }) {
  const opener = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.className = 'ink-sheet';
  dialog.setAttribute('aria-label', 'Write by hand');
  dialog.innerHTML = `
    <div class="ink-bar">
      <button type="button" class="btn btn-quiet" data-ink="close">Close</button>
      <div class="ink-tools" role="group" aria-label="Writing tools">
        <button type="button" class="btn btn-quiet" data-ink="pen" aria-pressed="true">Pen</button>
        <button type="button" class="btn btn-quiet" data-ink="eraser" aria-pressed="false">Eraser</button>
        <button type="button" class="btn btn-quiet" data-ink="size"></button>
        <button type="button" class="btn btn-quiet" data-ink="undo">Undo</button>
        <button type="button" class="btn btn-quiet" data-ink="redo">Redo</button>
        <button type="button" class="btn btn-quiet" data-ink="finger"></button>
        <button type="button" class="btn btn-quiet" data-ink="clear">Clear</button>
      </div>
      <div class="ink-finish">
        <button type="button" class="btn btn-quiet" data-ink="next">Next page</button>
        <button type="button" class="btn btn-primary" data-ink="done">Done</button>
      </div>
    </div>
    <p class="ink-status" role="status"></p>
    <div class="ink-scroll"><canvas class="ink-page" role="img" aria-label="Lined paper to write on"></canvas></div>`;
  document.body.append(dialog);

  const button = (name) => dialog.querySelector(`[data-ink="${name}"]`);
  const status = dialog.querySelector('.ink-status');
  const scroller = dialog.querySelector('.ink-scroll');
  const canvas = dialog.querySelector('canvas');
  const ctx = canvas.getContext('2d');

  let tool = 'pen';
  let size = 1;
  let finger = fingerWrites();
  let undo = [];
  let redo = [];
  let busy = false;
  let active = null; // { id, stroke } while writing, { id, before } while erasing
  let scroll = null; // a finger moving the page
  let penAt = 0;
  let draftTimer = null;
  let dirty = false;

  /* ---------- the page on screen ---------- */

  const scale = () => canvas.width / PAGE_W;
  function redraw() {
    ctx.setTransform(scale(), 0, 0, scale(), 0, 0);
    drawPaper(ctx);
    strokes.forEach((s) => drawStroke(ctx, s));
    if (active?.stroke) drawStroke(ctx, active.stroke, 0, false);
  }
  function fit() {
    const w = Math.min(scroller.clientWidth, 920);
    if (!w) return;
    const px = Math.round(w * Math.min(devicePixelRatio || 1, 2));
    if (canvas.width === px) return;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${(w * PAGE_H) / PAGE_W}px`;
    canvas.width = px;
    canvas.height = Math.round((px * PAGE_H) / PAGE_W);
    redraw();
  }
  const resizer = new ResizeObserver(fit);

  function refreshBar() {
    button('pen').setAttribute('aria-pressed', String(tool === 'pen'));
    button('eraser').setAttribute('aria-pressed', String(tool === 'eraser'));
    button('size').textContent = SIZES[size][0];
    button('size').setAttribute('aria-label', `Pen size: ${SIZES[size][0]}`);
    button('finger').textContent = finger ? 'Finger writes' : 'Finger scrolls';
    button('undo').disabled = !undo.length;
    button('redo').disabled = !redo.length;
    button('clear').disabled = !strokes.length;
  }

  /* ---------- drafts: saved after every change ---------- */

  const key = () => pageId || NEW_PAGE;
  async function keepDraft() {
    clearTimeout(draftTimer);
    if (!dirty) return true;
    dirty = false;
    try {
      if (strokes.length || pageId) await saveDraft(key(), strokes);
      else await dropDraft(key());
      return true;
    } catch {
      dirty = true;
      status.textContent = 'This page isn’t being kept as you write. Tap Done soon to save it.';
      return false;
    }
  }
  function changed(before) {
    undo.push(before);
    if (undo.length > 100) undo.shift();
    redo = [];
    touched();
  }
  function touched() {
    dirty = true;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(keepDraft, 400);
    refreshBar();
  }
  const onHide = () => { if (document.visibilityState === 'hidden') keepDraft(); };
  document.addEventListener('visibilitychange', onHide);

  /* ---------- writing ---------- */

  function at(e, box) {
    return [((e.clientX - box.left) * PAGE_W) / box.width, ((e.clientY - box.top) * PAGE_H) / box.height];
  }
  function addPoints(e) {
    const box = canvas.getBoundingClientRect();
    const all = e.getCoalescedEvents?.() || [];
    for (const ev of all.length ? all : [e]) {
      const [x, y] = at(ev, box);
      if (active.stroke) {
        const { p } = active.stroke;
        const n = p.length;
        if (n && Math.hypot(x - p[n - 3], y - p[n - 2]) < 1.5) continue;
        const force = ev.pointerType === 'pen' && ev.pressure ? ev.pressure : 0.5;
        p.push(Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(force * 20));
        drawStroke(ctx, active.stroke, n / 3, false);
      } else {
        const left = strokes.filter((s) => !strokeHit(s, x, y, ERASER));
        if (left.length !== strokes.length) { strokes = left; redraw(); }
      }
    }
  }
  function finish() {
    if (!active) return;
    const { stroke, before } = active;
    active = null;
    if (stroke) {
      drawStroke(ctx, stroke, stroke.p.length / 3);
      const was = strokes;
      strokes = [...strokes, stroke];
      changed(was);
    } else if (before.length !== strokes.length) {
      changed(before);
    }
  }

  scroller.addEventListener('pointerdown', (e) => {
    if (busy) return;
    const pen = e.pointerType === 'pen';
    if (pen) { penAt = Date.now(); scroll = null; }
    if (e.pointerType === 'touch' && !finger) {
      // A palm resting near the Pencil must not move the page.
      if (!active && !scroll && Date.now() - penAt > 500) scroll = { id: e.pointerId, y: e.clientY, top: scroller.scrollTop, moving: false };
      return;
    }
    if (e.target !== canvas || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (active) {
      if (!pen || active.pen) return;
      // The Pencil takes over from a palm: drop what the palm drew.
      if (active.before) strokes = active.before;
      active = null;
      redraw();
    }
    e.preventDefault();
    scroller.setPointerCapture(e.pointerId);
    const erase = tool === 'eraser' || (pen && (e.buttons & 32));
    active = erase ? { id: e.pointerId, pen, before: strokes } : { id: e.pointerId, pen, stroke: { w: SIZES[size][1], p: [] } };
    addPoints(e);
  });
  scroller.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'pen') penAt = Date.now();
    if (active?.id === e.pointerId) addPoints(e);
    else if (scroll?.id === e.pointerId) {
      const dy = scroll.y - e.clientY;
      if (!scroll.moving && Math.abs(dy) < 10) return;
      scroll.moving = true;
      scroller.scrollTop = scroll.top + dy;
    }
  });
  for (const type of ['pointerup', 'pointercancel']) {
    scroller.addEventListener(type, (e) => {
      if (active?.id === e.pointerId) finish();
      if (scroll?.id === e.pointerId) scroll = null;
    });
  }
  // iPadOS: without this, Scribble can swallow quick strokes and dots.
  for (const type of ['touchstart', 'touchmove']) {
    scroller.addEventListener(type, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  }

  /* ---------- saving ---------- */

  /** File this page with its entry. Returns false if it couldn't be saved. */
  async function savePage() {
    finish();
    clearTimeout(draftTimer);
    const old = pageId && findItem(pageId);
    const id = `${INK_PREFIX}${newId()}`;
    try {
      await putPhoto(id, await pageImage(strokes), false, Date.now(), packStrokes(strokes));
    } catch (err) {
      status.textContent = err?.message || 'The page couldn’t be saved. Try Done again.';
      dirty = true;
      await keepDraft();
      return false;
    }
    if (old) {
      // Saved pictures never change, so a page written on again becomes a new one in the same place.
      replacePage(old.date, pageId, id);
      forgetPhoto(pageId);
      date = old.date;
      const { entry, filed } = old.item;
      entryId = () => entry; // a next page goes with the same entry
      nextFiled = filed;
    } else {
      addPage(date, id, entryId() || '');
      if (nextFiled) setPage(date, id, { filed: true });
    }
    await dropDraft(key()).catch(() => {});
    dirty = false;
    onSaved(id);
    syncNow();
    return true;
  }
  let nextFiled = false;

  function close() {
    resizer.disconnect();
    document.removeEventListener('visibilitychange', onHide);
    dialog.close();
    dialog.remove();
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }

  async function closeKeeping() {
    if (busy) return;
    busy = true;
    finish();
    const changedPage = undo.length || redo.length;
    const kept = await keepDraft();
    busy = false;
    if (!kept) return;
    close();
    onSaved('');
    if (strokes.length && (changedPage || !pageId)) toast('Your page is kept here. Open it again to finish it.');
  }

  const actions = {
    close: closeKeeping,
    pen() { tool = 'pen'; },
    eraser() { tool = 'eraser'; },
    size() { size = (size + 1) % SIZES.length; tool = 'pen'; },
    finger() {
      finger = !finger;
      try { localStorage.setItem(FINGER_KEY, finger ? 'yes' : 'no'); } catch { /* just for now, then */ }
      status.textContent = finger ? 'Your finger writes too.' : 'The Pencil writes. Your finger scrolls.';
    },
    undo() { if (undo.length) { redo.push(strokes); strokes = undo.pop(); redraw(); touched(); } },
    redo() { if (redo.length) { undo.push(strokes); strokes = redo.pop(); redraw(); touched(); } },
    clear() {
      const before = strokes;
      strokes = [];
      changed(before);
      redraw();
      status.textContent = 'Page cleared. Tap Undo to bring it back.';
    },
    async next() {
      if (!strokes.length) { status.textContent = 'This page is still empty.'; return; }
      busy = true;
      if (await savePage()) {
        pageId = '';
        strokes = [];
        undo = [];
        redo = [];
        redraw();
        scroller.scrollTop = 0;
        status.textContent = 'Page saved. Here’s a fresh one.';
      }
      busy = false;
    },
    async done() {
      busy = true;
      if (!strokes.length) {
        await dropDraft(key()).catch(() => {});
        dirty = false;
        busy = false;
        close();
        onSaved('');
        if (pageId) toast('Nothing on the page, so the saved one stays as it was');
        return;
      }
      const ok = await savePage();
      busy = false;
      if (ok) { close(); toast('Handwritten page saved'); }
    },
  };
  dialog.addEventListener('click', async (e) => {
    const name = e.target.closest('[data-ink]')?.dataset.ink;
    if (!name || busy) return;
    finish();
    status.textContent = '';
    await actions[name]();
    refreshBar();
  });
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeKeeping(); });
  dialog.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') return;
    e.preventDefault();
    button(e.shiftKey ? 'redo' : 'undo').click();
  });

  refreshBar();
  dialog.showModal();
  fit();
  resizer.observe(scroller);
}
