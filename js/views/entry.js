/**
 * views/entry.js — one journal entry, folded under a heading.
 * The heading is the title you gave it, or else its first words. Under it
 * sit the time and the one or two themes it touches, so you can skim a day
 * without opening every entry. Tap to unfold; a verse for it, Edit and
 * Delete sit inside.
 */

import { formatTime } from '../dates.js';
import { topicsOf } from '../threads.js';
import { kindTags } from '../moment-kinds.js';
import { findItem } from '../store.js';
import { anotherEntryVerse, entryVerseBlock } from '../entry-verses.js';
import { esc } from '../dom.js';
import { isInk } from '../ink.js';
import { pageThumbs } from './pages.js';

// "Another verse" inside any entry, on any screen: swap in the next fitting verse.
document.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-another-verse]');
  if (!btn) return;
  ev.preventDefault();
  const id = btn.dataset.anotherVerse;
  const found = findItem(id);
  const box = btn.closest('[data-entry-verses]');
  if (!found || !['entries', 'moments'].includes(found.type) || !box) return;
  anotherEntryVerse(id);
  box.outerHTML = entryVerseBlock(found.item, found.type);
  document.querySelector(`[data-another-verse="${CSS.escape(id)}"]`)?.focus();
});

/** The title, or the first line cut to about 60 characters on a word. */
export function entryHeading(e) {
  const title = (e.title || '').trim();
  if (title) return title;
  if (!e.text.trim()) return 'Handwritten entry';
  const first = e.text.trim().split(/\n|(?<=[.!?])\s/)[0].trim();
  if (first.length <= 60) return first || 'Untitled entry';
  const cut = first.slice(0, 60);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 40)).replace(/[,;:\s]+$/, '')}…`;
}

/**
 * A folded entry.
 * @param {{ id, title, text, at }} e
 * @param {string} date  the day it belongs to (for Delete)
 * @param {{ open?: boolean, label?: string, pages?: object[] }} options  pages = photos that belong to it
 */
export function entryFold(e, date, { open = false, label = 'Journal', pages = [] } = {}) {
  const topics = topicsOf(e.text);
  return `
    <details class="entry-fold"${open ? ' open' : ''}>
      <summary>
        <span class="entry-head">${esc(entryHeading(e))}</span>
        <span class="entry-sub muted small">${esc(label)} · <time datetime="${esc(e.at)}">${esc(formatTime(e.at))}</time>${
          topics.length ? ` · ${topics.map(esc).join(', ')}` : ''}${
          pages.length ? ` · ${pages.some((p) => isInk(p.id)) ? '✍️' : '📷'} ${pages.length} page${pages.length === 1 ? '' : 's'}` : ''}</span>
      </summary>
      <div class="entry-body">
        ${e.kind ? `<p class="entry-kinds"><span class="muted small">How I showed up:</span> ${kindTags(e)}</p>` : ''}
        ${e.text.trim() ? `<p class="journal-entry-text">${esc(e.text.trim())}</p>` : ''}
        ${pageThumbs(pages)}
        ${entryVerseBlock(e)}
        <div class="entry-actions">
          <button type="button" class="btn btn-quiet btn-small" data-edit-item="${esc(e.id)}"
            aria-label="Edit or move “${esc(entryHeading(e))}”">Edit</button>
          <button type="button" class="btn btn-quiet btn-small btn-delete" data-delete-entry="${esc(e.id)}"
            data-date="${esc(date)}" aria-label="Delete “${esc(entryHeading(e))}”">Delete</button>
        </div>
      </div>
    </details>`;
}
