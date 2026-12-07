/**
 * views/writer.js — free journal writing
 * A roomy space to write about what's going on in life, any time of day.
 * Today's saved entries show as cards; a fresh box below saves as you type.
 * Used on the Morning screen and at the top of the Journal.
 */

import { addEntry, getDay, updateEntry } from '../store.js';
import { dayKey, formatTime, pickForDay } from '../dates.js';
import { esc, $, flash, toast } from '../dom.js';
import { openEditor } from './edit.js';
import { renderPagesEditor } from './pages.js';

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
export function renderWriter(box, { heading = 'Journal', onChange = () => {} } = {}) {
  const today = dayKey();
  const prefix = `w${(uidCounter += 1)}`;
  const entries = getDay(today).entries.filter((e) => e.text.trim());
  const prompt = pickForDay(PROMPTS, today);

  box.innerHTML = `
    <section class="card writer" aria-labelledby="${prefix}-h">
      <h2 class="card-label" id="${prefix}-h">${esc(heading)}</h2>
      ${entries.length ? `<ul class="writer-saved" aria-label="Saved today">
        ${entries.map((e) => `
          <li class="writer-card">
            <p class="muted small">Saved · started ${esc(formatTime(e.at))}</p>
            <p class="journal-entry-text">${esc(e.text.trim())}</p>
            <button type="button" class="btn btn-quiet btn-small" data-edit-entry="${esc(e.id)}"
              aria-label="Edit or move the entry from ${esc(formatTime(e.at))}">Edit</button>
          </li>`).join('')}
      </ul>` : ''}
      <div class="field writer-new">
        <label for="${prefix}-new">${entries.length ? 'Write another entry' : 'Write freely, whenever you like'}</label>
        <textarea id="${prefix}-new" rows="6" placeholder="${esc(prompt)}"></textarea>
        <p class="muted small" data-writer-hint>It saves as you type. Tap Save when you’re done to file it.</p>
      </div>
      <div class="writer-pages"></div>
      <div class="button-row writer-actions">
        <button type="button" class="btn btn-primary" data-save-entries>Save</button>
      </div>
      <p class="status" role="status" data-writer-status></p>
    </section>`;

  const area = $(`#${prefix}-new`, box);
  const status = $('[data-writer-status]', box);
  let id = null;
  let timer = null;

  const saveNow = () => {
    clearTimeout(timer);
    const text = area.value;
    if (!id) {
      if (!text.trim()) return false;
      id = addEntry(today, text).id;
    } else {
      updateEntry(today, id, text);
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

  // Save: file this entry as a card and give a fresh box.
  $('[data-save-entries]', box).addEventListener('click', () => {
    const had = saveNow() || Boolean(id);
    if (!had || !area.value.trim()) {
      toast(entries.length ? 'Everything is saved' : 'Nothing to save yet');
      area.focus();
      return;
    }
    renderWriter(box, { heading, onChange });
    toast('Journal entry saved');
    $('textarea', box)?.focus();
  });

  box.querySelectorAll('[data-edit-entry]').forEach((btn) =>
    btn.addEventListener('click', () => openEditor(btn.dataset.editEntry, () => {
      renderWriter(box, { heading, onChange });
      onChange();
    })));

  autoGrow(area);
  renderPagesEditor($('.writer-pages', box), today, onChange);
}

/** Let a textarea grow with its content so nothing is hidden. */
function autoGrow(el) {
  el.style.height = 'auto';
  el.style.height = `${Math.max(el.scrollHeight + 2, 160)}px`;
}
