/**
 * views/writer.js — free journal writing
 * A roomy space to write about what's going on in life, any time of day.
 * Today's saved entries show as cards; a fresh box below saves as you type.
 * Used on the Morning screen and at the top of the Journal.
 */

import { addEntry, getDay, setPage, updateEntry, writtenEntries } from '../store.js';
import { dayKey, pickForDay } from '../dates.js';
import { esc, $, flash, toast } from '../dom.js';
import { entryFold } from './entry.js';
import { kindChips, tickedKinds } from '../moment-kinds.js';
import { hydrate, pageThumbs, renderPagesEditor, wireViewer } from './pages.js';

const PROMPTS = [
  'What’s going on in life right now?',
  'What’s on your mind and heart today?',
  'What are you carrying into today?',
  'Where are you hoping to see God move?',
  'What happened, and how did it feel?',
  'What would you like to tell God about today?',
];

let uidCounter = 0;

/**
 * Draw the writing space into `box`.
 * Saved entries show as cards (tap Edit to change or move one); below them is
 * always a fresh box. Typing saves as you go; Save files the entry as a card
 * and clears the box for the next one.
 * @param {HTMLElement} box
 * @param {{ heading?: string, onChange?: Function }} options
 */
export function renderWriter(box, { heading = 'Journal', onChange = () => {}, justSaved = '' } = {}) {
  const today = dayKey();
  const prefix = `w${(uidCounter += 1)}`;
  const day = getDay(today);
  const entries = writtenEntries(day).filter((e) => e.text.trim() || day.pages.some((p) => p.filed && p.entry === e.id));
  const ids = new Set(entries.map((e) => e.id));
  const filed = day.pages.filter((p) => p.filed);
  const loose = filed.filter((p) => !ids.has(p.entry)); // photos saved on their own
  const prompt = pickForDay(PROMPTS, today);

  box.innerHTML = `
    <section class="card writer" aria-labelledby="${prefix}-h">
      <h2 class="card-label" id="${prefix}-h">${esc(heading)}</h2>
      ${entries.length || loose.length ? `<div class="writer-saved" role="group" aria-label="Saved today">
        ${entries.map((e) => entryFold(e, today, {
          label: 'Saved', open: e.id === justSaved, pages: filed.filter((p) => p.entry === e.id),
        })).join('')}
        ${pageThumbs(loose)}
      </div>` : ''}
      <div class="field writer-title">
        <label for="${prefix}-title">Title <span class="muted">(optional, so you can find it later)</span></label>
        <input id="${prefix}-title" type="text" maxlength="120" autocomplete="off" placeholder="A few words: what’s it about?">
      </div>
      <div class="field writer-new">
        <label for="${prefix}-new">${entries.length ? 'Write another entry' : 'Write freely, whenever you like'}</label>
        <textarea id="${prefix}-new" rows="6" placeholder="${esc(prompt)}"></textarea>
        <p class="muted small" data-writer-hint>Type, write by hand, or do both. It all saves as you go. Tap Save when you’re done to file it.</p>
      </div>
      <div class="writer-pages"></div>
      <fieldset class="field writer-kinds"><legend>How did I show up? <span class="muted">(optional)</span></legend>
        <div class="chips kind-chips" role="group">${kindChips()}</div></fieldset>
      <div class="button-row writer-actions">
        <button type="button" class="btn btn-primary" data-save-entries>Save</button>
      </div>
      <p class="status" role="status" data-writer-status></p>
    </section>`;

  const area = $(`#${prefix}-new`, box);
  const titleInput = $(`#${prefix}-title`, box);
  const status = $('[data-writer-status]', box);
  const chips = $('.writer-kinds', box);
  let id = null;
  let timer = null;

  const saveNow = () => {
    clearTimeout(timer);
    const text = area.value;
    const title = titleInput.value.trim();
    const kinds = tickedKinds(chips);
    if (!id) {
      if (!text.trim()) return false;
      id = addEntry(today, text, title, kinds).id;
      // Photos added before any writing belong to this entry.
      for (const p of getDay(today).pages) if (!p.filed && !p.entry) setPage(today, p.id, { entry: id });
    } else {
      updateEntry(today, id, text, title, kinds);
    }
    flash(status, 'Saving as you type…', 1200);
    onChange();
    return true;
  };

  area.addEventListener('input', () => {
    autoGrow(area);
    clearTimeout(timer);
    timer = setTimeout(saveNow, 600);
  });
  area.addEventListener('blur', () => { if (timer) saveNow(); });
  titleInput.addEventListener('input', () => {
    if (!id) return; // the title waits for some writing
    clearTimeout(timer);
    timer = setTimeout(saveNow, 600);
  });
  titleInput.addEventListener('blur', () => { if (timer) saveNow(); });
  // The choices wait for some writing, like the title.
  chips.addEventListener('change', (ev) => { if (ev.target.matches('input[data-kind-chip]') && id) setTimeout(saveNow); }); // after the chip rules run

  // Save: file this entry as a card and give a fresh box.
  $('[data-save-entries]', box).addEventListener('click', () => {
    const had = saveNow() || Boolean(id);
    const drafts = getDay(today).pages.filter((p) => !p.filed);
    if ((!had || !area.value.trim()) && drafts.length) {
      // Pages with no typing. With a title or a choice they become an entry; if not, pages on their own.
      const title = titleInput.value.trim();
      const kinds = tickedKinds(chips);
      const entry = id || (title || kinds.length ? addEntry(today, '', title, kinds).id : '');
      drafts.forEach((p) => setPage(today, p.id, { filed: true, entry }));
      renderWriter(box, { heading, onChange, justSaved: entry });
      toast(drafts.length === 1 ? 'Handwritten page saved' : 'Handwritten pages saved');
      onChange();
      return;
    }
    if (!had || !area.value.trim()) {
      toast(entries.length ? 'Everything is saved' : 'Nothing to save yet');
      area.focus();
      return;
    }
    drafts.forEach((p) => setPage(today, p.id, { filed: true, entry: id }));
    const saved = id;
    renderWriter(box, { heading, onChange, justSaved: saved });
    // Show the entry just saved, open, with its verse (or go straight to a fresh box if it has none).
    const verse = box.querySelector(`[data-entry-verses="${CSS.escape(saved)}"]`);
    toast(`${drafts.length ? `Journal entry saved with ${drafts.length === 1 ? 'its page' : `${drafts.length} pages`}` : 'Journal entry saved'}${verse ? '. Here’s a verse for it.' : ''}`);
    onChange();
    if (!verse) {
      $('textarea', box)?.focus();
      return;
    }
    verse.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    verse.focus({ preventScroll: true });
  });

  autoGrow(area);
  renderPagesEditor($('.writer-pages', box), today, onChange, () => id || '');
  hydrate(box);
  wireViewer(box);
}

/** Let a textarea grow with its content so nothing is hidden. */
function autoGrow(el) {
  el.style.height = 'auto';
  el.style.height = `${Math.max(el.scrollHeight + 2, 160)}px`;
}
