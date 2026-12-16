/**
 * views/work.js — Work
 * Open a work event (a meeting, a hard conversation, a decision), add some
 * context if you like, and get a verse about God at work in it.
 * The verse is chosen on this device from the library in verses.js.
 * Also a quick note of anywhere God showed up that's worth remembering.
 */

import { dayKey, formatTime, relativeDay } from '../dates.js';
import {
  addNoticed, addWork, listNoticed, listWork, newId, removeNoticed, removeWork, setWorkVerse,
} from '../store.js';
import { analyse, anotherVerse, pickVerse, suggest, themeByKey, verseText } from '../verses.js';
import { esc, $, flash, toast } from '../dom.js';
import { daySwitch, flowBar, nextCard } from './flow.js';

export const title = 'Work';
export const tab = 'carry'; // the Work half of Today

const SHOWN = 30;   // how many past events to list here (the Journal has them all)
const NOTES_SHOWN = 10;
let openId = null;  // the event to show open (the one just added)

export function render(root) {
  root.innerHTML = `
    ${flowBar('day')}
    <header class="screen-head">
      <p class="eyebrow">God is already at work</p>
      <h1 class="screen-title" tabindex="-1">Work</h1>
      <p class="lede">Open what’s ahead of you at work and find a verse to carry into it.</p>
    </header>
    ${daySwitch('work')}

    <form class="card work-form" id="work-form" novalidate>
      <h2 class="card-label">Open a work event</h2>
      <div class="field">
        <label for="work-title">What’s happening?</label>
        <input id="work-title" name="title" type="text" maxlength="120" autocomplete="off"
               placeholder="e.g. Budget meeting with finance" aria-describedby="work-error">
        <p class="field-error" id="work-error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="work-context">Context <span class="muted">(optional)</span></label>
        <textarea id="work-context" name="context" rows="3" maxlength="1000"
                  placeholder="How you feel, who’s involved, what’s at stake" aria-describedby="work-hint"></textarea>
        <p class="muted small" id="work-hint">The more you say, the better the verse fits. It stays in your journal.</p>
      </div>
      <button type="submit" class="btn btn-primary btn-wide">Find a verse</button>
      <p class="status" id="work-status" role="status"></p>
    </form>

    <form class="card notice-form" id="notice-form" novalidate>
      <h2 class="card-label"><label for="notice-text">Where did God show up?</label></h2>
      <textarea id="notice-text" rows="2" maxlength="1000" aria-describedby="notice-error"
                placeholder="Anything worth noting: a kind word, an answer, perfect timing"></textarea>
      <p class="field-error" id="notice-error" aria-live="polite"></p>
      <button type="submit" class="btn btn-primary btn-wide">Save note</button>
      <p class="status" id="notice-status" role="status"></p>
    </form>

    <section aria-labelledby="notice-list-label" id="notice-section">
      <h2 class="section-label" id="notice-list-label">God showed up</h2>
      <ul class="moment-list" id="notice-list"></ul>
      <p class="card-foot"><a href="#journey">See the threads in your year →</a></p>
      <p><a class="btn btn-primary btn-wide btn-god" href="#timeline">✦ God showing up this year</a></p>
    </section>

    <section aria-labelledby="work-list-label">
      <h2 class="section-label" id="work-list-label">Work events</h2>
      <div id="work-list"></div>
    </section>
    ${nextCard('day')}
  `;

  renderList(root);
  renderNotes(root);
  wireForm(root);
  wireNotes(root);
}

function renderNotes(root) {
  const list = $('#notice-list', root);
  const notes = listNoticed(NOTES_SHOWN);
  $('#notice-section', root).hidden = !notes.length;
  list.innerHTML = notes.map((n) => noticeItem(n, { removable: true })).join('');
  list.querySelectorAll('[data-remove-note]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const note = notes.find((n) => n.id === btn.dataset.removeNote);
      removeNoticed(note.date, note.id);
      renderNotes(root);
      flash($('#notice-status', root), 'Note removed.');
      $('#notice-text', root).focus();
    }));
}

/** One "God showed up" note (also used by the journal). */
export function noticeItem(n, { removable = false, showDay = true } = {}) {
  const when = showDay ? `${relativeDay(n.date)}, ${formatTime(n.at)}` : formatTime(n.at);
  return `
    <li class="moment notice">
      <div class="moment-meta">
        <span class="tag tag-notice">God showed up</span>
        <time class="muted" datetime="${esc(n.at)}">${esc(when)}</time>
      </div>
      <p class="moment-text">${esc(n.text)}</p>
      <button type="button" class="link-button edit-link" data-edit-item="${esc(n.id)}"
        aria-label="Edit note: ${esc(n.text)}">Edit</button>
      ${removable ? `<button type="button" class="icon-button" data-remove-note="${esc(n.id)}"
          aria-label="Remove note: ${esc(n.text)}">×</button>` : ''}
    </li>`;
}

function wireNotes(root) {
  const form = $('#notice-form', root);
  const text = $('#notice-text', root);
  const error = $('#notice-error', root);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!text.value.trim()) {
      error.textContent = 'Write a few words about what you noticed.';
      text.setAttribute('aria-invalid', 'true');
      text.focus();
      return;
    }
    addNoticed(dayKey(), text.value);
    text.value = '';
    text.removeAttribute('aria-invalid');
    error.textContent = '';
    renderNotes(root);
    flash($('#notice-status', root), 'Noted. Thank God for it.');
    toast('Saved');
  });
  text.addEventListener('input', () => {
    if (text.value.trim()) {
      error.textContent = '';
      text.removeAttribute('aria-invalid');
    }
  });
}

function renderList(root) {
  const box = $('#work-list', root);
  const events = listWork(SHOWN);
  if (!events.length) {
    box.innerHTML = `<p class="empty card">Nothing yet. Before your next meeting, open it here.</p>`;
    return;
  }
  box.innerHTML = events.map((e) => workCard(e, { open: e.id === openId, editable: true })).join('');

  box.querySelectorAll('[data-another]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const event = events.find((e) => e.id === btn.dataset.another);
      const text = `${event.title} ${event.context}`;
      const second = secondVerse(event);
      setWorkVerse(event.date, event.id, anotherVerse(text, event.verse, { context: 'work', exclude: second ? [second.ref] : [] }));
      openId = event.id;
      renderList(root);
      $(`[data-verse-for="${CSS.escape(event.id)}"]`, root)?.focus();
    }));

  box.querySelectorAll('[data-remove-work]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const event = events.find((e) => e.id === btn.dataset.removeWork);
      removeWork(event.date, event.id);
      renderList(root);
      flash($('#work-status', root), 'Work event removed.');
      $('#work-title', root).focus();
    }));
}

/** A second verse when the event clearly holds a second, different idea (worked out, not saved). */
function secondVerse(e) {
  const s = suggest(`${e.title} ${e.context}`, { context: 'work', avoid: [e.verse] }).second;
  return s && s.ref !== e.verse ? s : null;
}

/** Why this verse: which theme it matched and the words that showed it. */
export function whyNote(event) {
  const theme = themeByKey(event.theme);
  const { theme: found, matched } = analyse(`${event.title} ${event.context}`);
  if (found.key !== theme.key || !matched.length) return theme.note;
  const words = matched.slice(0, 2).map((w) => `“${w}”`).join(' and ');
  return `This sounds like ${theme.label} (you mentioned ${words}). ${theme.note}`;
}

/**
 * One work event as an openable card (also used by the journal).
 * @param {object} e  the event, with `date`
 * @param {{open?: boolean, editable?: boolean, showDay?: boolean}} options
 */
export function workCard(e, { open = false, editable = false, showDay = true } = {}) {
  const when = showDay ? `${relativeDay(e.date)}, ${formatTime(e.at)}` : formatTime(e.at);
  const second = secondVerse(e);
  return `
    <details class="card work-event" ${open ? 'open' : ''}>
      <summary>
        <span class="work-title">${esc(e.title)}</span>
        <span class="muted small"><time datetime="${esc(e.at)}">${esc(when)}</time> · ${esc(e.verse)}</span>
      </summary>
      ${e.context ? `<p class="work-context">${esc(e.context)}</p>` : ''}
      <figure class="verse work-verse" tabindex="-1" data-verse-for="${esc(e.id)}">
        <blockquote><p>${esc(verseText(e.verse))}</p></blockquote>
        <figcaption>${esc(e.verse)} <span class="muted">(NIV)</span></figcaption>
      </figure>
      <p class="work-why">${esc(whyNote(e))}</p>
      ${second ? `
        <p class="work-why">And for ${esc(second.label)}${second.matched.length ? ` (${second.matched.slice(0, 2).map((w) => `“${esc(w)}”`).join(' and ')})` : ''}:</p>
        <figure class="verse work-verse">
          <blockquote><p>${esc(verseText(second.ref))}</p></blockquote>
          <figcaption>${esc(second.ref)} <span class="muted">(NIV)</span></figcaption>
        </figure>` : ''}
      <div class="button-row">
        <button type="button" class="btn btn-quiet" data-edit-item="${esc(e.id)}"
          aria-label="Edit work event: ${esc(e.title)}">Edit</button>
      ${editable ? `
        <button type="button" class="btn btn-quiet" data-another="${esc(e.id)}">Show another verse</button>
        <button type="button" class="btn btn-quiet" data-remove-work="${esc(e.id)}"
                aria-label="Remove work event: ${esc(e.title)}">Remove</button>` : ''}
      </div>
    </details>`;
}

function wireForm(root) {
  const form = $('#work-form', root);
  const titleInput = $('#work-title', root);
  const context = $('#work-context', root);
  const error = $('#work-error', root);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = titleInput.value.trim();
    if (!text) {
      error.textContent = 'Name the meeting, conversation or decision.';
      titleInput.setAttribute('aria-invalid', 'true');
      titleInput.focus();
      return;
    }
    const id = newId();
    const last = listWork(1)[0]; // don't repeat the last event's verse where another fits
    const pick = pickVerse(`${text} ${context.value}`, id, { context: 'work', avoid: last ? [last.verse] : [] });
    addWork(dayKey(), { id, title: text, context: context.value, verse: pick.ref, theme: pick.theme });
    openId = id;
    form.reset();
    titleInput.removeAttribute('aria-invalid');
    error.textContent = '';
    renderList(root);
    flash($('#work-status', root), 'Saved. Here’s a verse for it.');
    toast('Saved');
    const verse = $(`[data-verse-for="${CSS.escape(id)}"]`, root);
    verse?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    verse?.focus({ preventScroll: true });
  });

  titleInput.addEventListener('input', () => {
    if (titleInput.value.trim()) {
      error.textContent = '';
      titleInput.removeAttribute('aria-invalid');
    }
  });
}
