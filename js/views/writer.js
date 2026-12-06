/**
 * views/writer.js — free journal writing
 * A roomy space to write about what's going on in life, any time of day.
 * Today's entries are shown and editable; each saves as you type.
 * Used on the Morning screen and at the top of the Journal.
 */

import { addEntry, getDay, removeEntry, updateEntry } from '../store.js';
import { dayKey, formatTime, pickForDay } from '../dates.js';
import { esc, $, debounce, flash } from '../dom.js';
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
 * @param {HTMLElement} box
 * @param {{ heading?: string, onChange?: Function }} options
 */
export function renderWriter(box, { heading = 'Journal', onChange = () => {} } = {}) {
  const today = dayKey();
  const prefix = `w${(uidCounter += 1)}`;
  const entries = getDay(today).entries;
  const prompt = pickForDay(PROMPTS, today);

  box.innerHTML = `
    <section class="card writer" aria-labelledby="${prefix}-h">
      <h2 class="card-label" id="${prefix}-h">${esc(heading)}</h2>
      <p class="muted small">Write as much as you like, whenever you like. It saves as you go.</p>
      <div class="writer-entries">
        ${entries.map((e) => entryHtml(prefix, e, prompt)).join('')}
        ${entries.length ? '' : entryHtml(prefix, null, prompt)}
      </div>
      <div class="writer-pages"></div>
      <div class="button-row writer-actions">
        <button type="button" class="btn btn-primary" data-save-entries>Save</button>
        <button type="button" class="btn btn-quiet" data-new-entry>+ New entry</button>
      </div>
      <p class="status" role="status" data-writer-status></p>
    </section>`;

  const status = $('[data-writer-status]', box);
  const list = $('.writer-entries', box);

  // Save each entry a moment after typing stops (or right away on leaving it).
  const pending = new Map();
  const saveNow = (area) => {
    clearTimeout(pending.get(area));
    pending.delete(area);
    const text = area.value;
    if (!area.dataset.id) {
      if (!text.trim()) return;
      area.dataset.id = addEntry(today, text).id;
      area.closest('.writer-entry').querySelector('.writer-time').textContent = `Started ${formatTime(new Date().toISOString())}`;
    } else {
      updateEntry(today, area.dataset.id, text);
    }
    flash(status, 'Saved', 1500);
    onChange();
  };
  const saveSoon = (area) => {
    clearTimeout(pending.get(area));
    pending.set(area, setTimeout(() => saveNow(area), 600));
  };

  list.addEventListener('input', (e) => {
    if (!e.target.matches('textarea')) return;
    autoGrow(e.target);
    saveSoon(e.target);
  });
  list.addEventListener('focusout', (e) => {
    if (e.target.matches('textarea') && pending.has(e.target)) saveNow(e.target);
  });

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-entry]');
    if (!btn) return;
    if (btn.dataset.armed !== 'yes') {
      btn.dataset.armed = 'yes';
      btn.textContent = 'Tap again to remove';
      return;
    }
    const wrap = btn.closest('.writer-entry');
    const area = $('textarea', wrap);
    clearTimeout(pending.get(area));
    if (area.dataset.id) removeEntry(today, area.dataset.id);
    wrap.remove();
    if (!list.querySelector('.writer-entry')) list.insertAdjacentHTML('beforeend', entryHtml(prefix, null, prompt));
    flash(status, 'Entry removed.');
    onChange();
  });

  // The Save button: save everything now (it also saves as you type).
  $('[data-save-entries]', box).addEventListener('click', () => {
    list.querySelectorAll('textarea').forEach((area) => {
      pending.set(area, null);
      saveNow(area);
    });
    flash(status, 'Saved ✓', 3000);
  });

  $('[data-new-entry]', box).addEventListener('click', () => {
    const blank = [...list.querySelectorAll('textarea')].find((t) => !t.value.trim());
    if (blank) {
      blank.focus();
      return;
    }
    list.insertAdjacentHTML('beforeend', entryHtml(prefix, null, prompt));
    const areas = list.querySelectorAll('textarea');
    areas[areas.length - 1].focus();
  });

  list.querySelectorAll('textarea').forEach(autoGrow);
  renderPagesEditor($('.writer-pages', box), today, onChange);
}

function entryHtml(prefix, entry, prompt) {
  const id = `${prefix}-${entry ? entry.id : `new${Math.random().toString(36).slice(2, 7)}`}`;
  return `
    <div class="writer-entry">
      <div class="writer-meta">
        <label for="${esc(id)}" class="writer-time">${entry ? `Started ${esc(formatTime(entry.at))}` : 'New entry'}</label>
        <button type="button" class="link-button" data-remove-entry>Remove</button>
      </div>
      <textarea id="${esc(id)}" rows="6" ${entry ? `data-id="${esc(entry.id)}"` : ''}
                placeholder="${esc(prompt)}">${entry ? esc(entry.text) : ''}</textarea>
    </div>`;
}

/** Let a textarea grow with its content so nothing is hidden. */
function autoGrow(el) {
  el.style.height = 'auto';
  el.style.height = `${Math.max(el.scrollHeight + 2, 160)}px`;
}
