/**
 * views/journal.js — Journal
 * Three sections, chosen with chips at the top so nothing is buried:
 * Write (today's entries and page photos), Past days (search and filter), and
 * Keep (backup, sync, reminder, names). Links to God showing up and
 * Repentance & repair sit under the chips. Your year has its own tab.
 * Past days are folded: each shows its date and the headings of what's in it;
 * tap a day to open it, and tap an entry to read it.
 */

import { DRIVERS, EVENING_PROMPTS, REPAIR_STATUS } from '../content.js';
import { formatDay, relativeDay } from '../dates.js';
import { listDays, peopleInJournal, tripDays, writtenEntries } from '../store.js';
import { esc, $ } from '../dom.js';
import { momentItem } from './today.js';
import { kindsText } from '../moment-kinds.js';
import { noticeItem, workCard } from './work.js';
import { hydrate, pageThumbs, wireViewer } from './pages.js';
import { renderSettings } from './settings.js';
import { renderWriter } from './writer.js';
import { handoff as repentHandoff } from './repair.js';
import { entryFold, entryHeading } from './entry.js';
import { dayKey } from '../dates.js';

export const title = 'Journal';

// Keep search and filter while the app is open.
const filters = { query: '', person: '' };
let section = 'write'; // write | days | keep
const opened = new Set(); // days you unfolded while the app is open
const SECTIONS = [['write', '✎ Write'], ['days', '▤ Past days'], ['keep', '⚙ Keep']];

export function render(root) {
  // Arriving from a word on "Your year": search for it.
  // Arriving from "See it in the Journal": open Past days.
  if (sessionStorage.getItem('safe-and-seen:journal-section') === 'days') {
    sessionStorage.removeItem('safe-and-seen:journal-section');
    section = 'days';
  }
  // Arriving from a day on Home's week: open that day.
  const dayWanted = sessionStorage.getItem('safe-and-seen:journal-day');
  if (dayWanted) {
    sessionStorage.removeItem('safe-and-seen:journal-day');
    section = 'days';
    filters.query = '';
    filters.person = '';
    opened.add(dayWanted);
    requestAnimationFrame(() => root.querySelector(`details.day-fold[data-date="${dayWanted}"]`)
      ?.scrollIntoView({ block: 'start' }));
  }
  const wanted = sessionStorage.getItem('safe-and-seen:search');
  if (wanted) {
    sessionStorage.removeItem('safe-and-seen:search');
    filters.query = wanted;
    filters.person = '';
    section = 'days';
  }

  root.innerHTML = `
    <header class="screen-head">
      <h1 class="screen-title" tabindex="-1">Journal</h1>
    </header>

    <div class="chips journal-sections" role="tablist" aria-label="Journal sections">
      ${SECTIONS.map(([key, label]) => `
        <button type="button" class="chip-tab" role="tab" id="jt-${key}" aria-controls="jp-${key}"
          aria-selected="${section === key}" tabindex="${section === key ? 0 : -1}" data-section="${key}">${label}</button>`).join('')}
    </div>
    <nav class="journal-links" aria-label="More in your journal">
      <a href="#timeline">✦ God showing up</a>
      <a href="#repair">Repentance &amp; repair</a>
    </nav>

    <div role="tabpanel" id="jp-write" aria-labelledby="jt-write"${section === 'write' ? '' : ' hidden'}>
      <div id="journal-writer"></div>
    </div>

    <div role="tabpanel" id="jp-days" aria-labelledby="jt-days"${section === 'days' ? '' : ' hidden'}>
    <div class="journal-tools" role="search">
      <div class="field">
        <label for="journal-search">Search</label>
        <input id="journal-search" type="search" placeholder="Words, names, dates…" autocomplete="off"
               value="${esc(filters.query)}">
      </div>
      <div class="field">
        <label for="journal-person">Person</label>
        <select id="journal-person"></select>
      </div>
    </div>
    <div class="journal-count-row">
      <p class="muted result-count" id="journal-count" role="status"></p>
      <button type="button" class="link-button" id="journal-toggle">Open all days</button>
    </div>
    <div id="journal-days"></div>
    </div>

    <div role="tabpanel" id="jp-keep" aria-labelledby="jt-keep"${section === 'keep' ? '' : ' hidden'}>
      <div id="settings"></div>
    </div>
  `;

  // Chips switch sections (arrow keys move between them, as tabs do).
  const tabs = [...root.querySelectorAll('[data-section]')];
  const pick = (tab, focus = false) => {
    section = tab.dataset.section;
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(`#jp-${t.dataset.section}`, root).hidden = !on;
    }
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); pick(tabs[(i + step + tabs.length) % tabs.length], true); }
    });
  });

  const search = $('#journal-search', root);
  const person = $('#journal-person', root);

  const people = peopleInJournal();
  if (filters.person && !people.includes(filters.person)) filters.person = '';
  person.innerHTML = `<option value="">Everyone</option>` +
    people.map((p) => `<option ${p === filters.person ? 'selected' : ''}>${esc(p)}</option>`).join('');

  search.addEventListener('input', () => {
    filters.query = search.value;
    renderDays(root);
  });
  person.addEventListener('change', () => {
    filters.person = person.value;
    renderDays(root);
  });

  wireViewer($('#journal-days', root));
  $('#journal-days', root).addEventListener('click', (e) => {
    const a = e.target.closest('[data-repent-focus]');
    if (a) repentHandoff({ focus: a.dataset.repentFocus });
  });
  // Remember which days are open, so an edit or delete doesn't fold them again.
  $('#journal-days', root).addEventListener('toggle', (e) => {
    const d = e.target.closest?.('details.day-fold');
    if (!d || e.target !== d) return;
    if (d.open) opened.add(d.dataset.date); else opened.delete(d.dataset.date);
  }, true);
  const toggleAll = $('#journal-toggle', root);
  toggleAll.addEventListener('click', () => {
    const folds = [...root.querySelectorAll('details.day-fold')];
    const open = folds.some((d) => !d.open);
    folds.forEach((d) => { d.open = open; });
    toggleAll.textContent = open ? 'Fold all days' : 'Open all days';
  });
  renderDays(root);
  renderWriter($('#journal-writer', root), { heading: 'Write', onChange: () => renderDays(root) });
  // Settings can change the journal (import, clearing samples): re-render it all.
  renderSettings($('#settings', root), () => render(root));
}

function renderDays(root) {
  const box = $('#journal-days', root);
  const all = listDays();
  const q = filters.query.trim().toLowerCase();

  trips = tripDays(); // before searching, so "trip" finds days away
  const shown = all
    .map((day) => {
      // With a person filter, show only that person's moments on each day (work events and notes are left out).
      if (!filters.person) return day;
      return { ...day, moments: day.moments.filter((m) => m.who === filters.person), repents: day.repents.filter((r) => r.who === filters.person), work: [], noticed: [], entries: [], pages: [] };
    })
    .filter((day) => !filters.person || day.moments.length || day.repents.length)
    .filter((day) => !q || searchText(day).includes(q));

  const count = $('#journal-count', root);
  count.textContent = filters.query || filters.person
    ? `${shown.length} of ${all.length} day${all.length === 1 ? '' : 's'}`
    : '';

  if (!all.length) {
    box.innerHTML = `<p class="empty card">Your days will gather here: prayers, moments, work events, where God showed up, and evening reflections.</p>`;
    return;
  }
  if (!shown.length) {
    box.innerHTML = `<p class="empty card">Nothing matches. Try another word or person.</p>`;
    return;
  }
  searching = Boolean(q || filters.person);
  box.innerHTML = shown.map(dayCard).join('');
  hydrate(box);
}

/** Everything searchable about a day, lowercased. */
function searchText(day) {
  return [
    day.date,
    formatDay(day.date),
    relativeDay(day.date),
    ...day.moments.flatMap((m) => [m.who, m.text, m.note, kindsText(m)]),
    ...day.work.flatMap((w) => [w.title, w.context, w.verse, 'work']),
    ...day.noticed.flatMap((n) => [n.text, 'god showed up']),
    ...day.entries.flatMap((e) => [e.title, e.text]),
    ...day.pages.map((p) => `${p.text} handwritten page photo`),
    ...day.repents.flatMap((r) => [r.who, r.text, r.led, r.prayer, r.repair?.text, r.repair?.grace, r.repair?.next,
      'repentance repair', REPAIR_STATUS[r.status], ...r.drivers.map((d) => DRIVERS[d])]),
    ...Object.values(day.reflection),
    trips.has(day.date) ? `${trips.get(day.date)} trip travel away` : '',
  ].join(' \n ').toLowerCase();
}

let trips = new Map();
let searching = false;

/** A short list of what's in a day, for its folded heading. */
function dayIndex(day, entries, reflections) {
  const n = (count, one, many = `${one}s`) => (count ? `${count} ${count === 1 ? one : many}` : '');
  const rest = [
    n(day.pages.length, 'handwritten page'),
    n(day.moments.length, 'moment'),
    n(day.noticed.length, 'God showed up', 'God showed up'),
    n(day.work.length, 'work event'),
    n(day.repents.length, 'repair'),
    reflections.length ? 'Evening' : '',
  ].filter(Boolean).join(' · ');
  return `
    ${entries.length ? `<ul class="day-index">${entries.map((e) => `<li>${esc(entryHeading(e))}</li>`).join('')}</ul>` : ''}
    ${rest ? `<span class="day-rest muted small">${esc(rest)}</span>` : ''}`;
}

function dayCard(day) {
  const reflections = EVENING_PROMPTS.filter((p) => day.reflection[p.key].trim());
  const entries = writtenEntries(day);
  const open = searching || opened.has(day.date) || day.date === dayKey();
  const q = filters.query.trim().toLowerCase();
  return `
    <details class="card day day-fold" data-date="${day.date}"${open ? ' open' : ''}>
      <summary class="day-head">
        <span class="day-line">
          <span class="day-title" id="day-${day.date}">${esc(relativeDay(day.date))}</span>
          ${relativeDay(day.date) !== formatDay(day.date) ? `<span class="muted small">${esc(formatDay(day.date))}</span>` : ''}
          ${day.prayed ? '<span class="tag tag-prayed">Prayed</span>' : ''}
          ${day.sample ? '<span class="tag tag-sample">Sample</span>' : ''}
          ${trips.has(day.date) ? `<span class="tag tag-trip">✈ ${trips.get(day.date) === 'work' ? 'Work trip' : 'Personal trip'}</span>` : ''}
        </span>
        ${dayIndex(day, entries, reflections)}
      </summary>
      <div class="day-body">
      ${pageThumbs(day.pages.filter((p) => !entries.some((e) => e.id === p.entry)))}
      ${entries.map((e) => entryFold(e, day.date, {
        open: Boolean(q) && `${e.title || ''} ${e.text}`.toLowerCase().includes(q),
        pages: day.pages.filter((p) => p.entry === e.id),
      })).join('')}
      ${day.moments.length ? `<ul class="moment-list">${day.moments.map((m) => momentItem(m)).join('')}</ul>` : ''}
      ${day.noticed.length ? `
        <ul class="moment-list notice-list">${day.noticed.map((n) => noticeItem(n, { showDay: false })).join('')}</ul>` : ''}
      ${day.work.length ? `
        <div class="work-list">${day.work.map((w) => workCard({ ...w, date: day.date }, { showDay: false })).join('')}</div>` : ''}
      ${day.repents.length ? `
        <ul class="moment-list">${day.repents.map((r) => `
          <li class="moment">
            <div class="moment-meta">
              <span class="tag ${r.status === 'open' ? 'tag-closed' : 'tag-notice'}">Repentance &amp; repair · ${esc(REPAIR_STATUS[r.status])}</span>
              ${r.who ? `<span class="muted">${esc(r.who)}</span>` : ''}
            </div>
            <p class="moment-text">${esc(r.text)}</p>
            ${r.repair?.text && r.status !== 'open' ? `<p class="moment-note">Made right: ${esc(r.repair.text)}</p>` : ''}
            <p class="small"><a href="#repair" data-repent-focus="${esc(r.id)}">${r.status === 'open' ? 'Make it right →' : 'Open →'}</a>
              · <button type="button" class="link-button" data-edit-item="${esc(r.id)}">Edit</button></p>
          </li>`).join('')}</ul>` : ''}
      ${reflections.length ? `
        <dl class="reflections">
          ${reflections.map((p) => `<dt>${esc(p.label)}</dt><dd>${esc(day.reflection[p.key])}</dd>`).join('')}
        </dl>` : ''}
      </div>
    </details>`;
}
