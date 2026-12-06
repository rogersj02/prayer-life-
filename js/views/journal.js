/**
 * views/journal.js — Journal
 * Past days, newest first, with search and a filter by person.
 * The "Keep" settings (backup, reminder, names, sample data) sit below.
 */

import { EVENING_PROMPTS } from '../content.js';
import { formatDay, relativeDay } from '../dates.js';
import { listDays, peopleInJournal } from '../store.js';
import { esc, $ } from '../dom.js';
import { momentItem } from './today.js';
import { noticeItem, workCard } from './work.js';
import { hydrate, pageThumbs, wireViewer } from './pages.js';
import { renderSettings } from './settings.js';
import { renderWriter } from './writer.js';
import { formatTime } from '../dates.js';

export const title = 'Journal';

// Keep search and filter while the app is open.
const filters = { query: '', person: '' };

export function render(root) {
  // Arriving from a word on "Your year": search for it.
  const wanted = sessionStorage.getItem('safe-and-seen:search');
  if (wanted) {
    sessionStorage.removeItem('safe-and-seen:search');
    filters.query = wanted;
    filters.person = '';
  }

  root.innerHTML = `
    <header class="screen-head">
      <h1 class="screen-title" tabindex="-1">Journal</h1>
    </header>

    <div id="journal-writer"></div>

    <a class="card link-card" href="#journey">
      <span class="link-card-title">Your year</span>
      <span class="muted small">Threads, answered prayers, and where God showed up, month by month →</span>
    </a>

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
    <p class="muted result-count" id="journal-count" role="status"></p>
    <div id="journal-days"></div>

    <div id="settings"></div>
  `;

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
  renderDays(root);
  renderWriter($('#journal-writer', root), { heading: 'Write', onChange: () => renderDays(root) });
  // Settings can change the journal (import, clearing samples): re-render it all.
  renderSettings($('#settings', root), () => render(root));
}

function renderDays(root) {
  const box = $('#journal-days', root);
  const all = listDays();
  const q = filters.query.trim().toLowerCase();

  const shown = all
    .map((day) => {
      // With a person filter, show only that person's moments on each day (work events and notes are left out).
      if (!filters.person) return day;
      return { ...day, moments: day.moments.filter((m) => m.who === filters.person), work: [], noticed: [], entries: [], pages: [] };
    })
    .filter((day) => !filters.person || day.moments.length)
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
  box.innerHTML = shown.map(dayCard).join('');
  hydrate(box);
}

/** Everything searchable about a day, lowercased. */
function searchText(day) {
  return [
    day.date,
    formatDay(day.date),
    relativeDay(day.date),
    ...day.moments.flatMap((m) => [m.who, m.text, m.note]),
    ...day.work.flatMap((w) => [w.title, w.context, w.verse, 'work']),
    ...day.noticed.flatMap((n) => [n.text, 'god showed up']),
    ...day.entries.map((e) => e.text),
    ...day.pages.map((p) => `${p.text} handwritten page photo`),
    ...Object.values(day.reflection),
  ].join(' \n ').toLowerCase();
}

function dayCard(day) {
  const reflections = EVENING_PROMPTS.filter((p) => day.reflection[p.key].trim());
  return `
    <article class="card day" aria-labelledby="day-${day.date}">
      <header class="day-head">
        <h2 id="day-${day.date}" class="day-title">${esc(relativeDay(day.date))}</h2>
        ${relativeDay(day.date) !== formatDay(day.date) ? `<p class="muted">${esc(formatDay(day.date))}</p>` : ''}
        <p class="day-badges">
          ${day.prayed ? '<span class="tag tag-prayed">Prayed</span>' : ''}
          ${day.sample ? '<span class="tag tag-sample">Sample</span>' : ''}
        </p>
      </header>
      ${pageThumbs(day.pages)}
      ${day.entries.filter((e) => e.text.trim()).map((e) => `
        <div class="journal-entry">
          <p class="muted small"><time datetime="${esc(e.at)}">${esc(formatTime(e.at))}</time></p>
          <p class="journal-entry-text">${esc(e.text.trim())}</p>
        </div>`).join('')}
      ${day.moments.length ? `<ul class="moment-list">${day.moments.map((m) => momentItem(m)).join('')}</ul>` : ''}
      ${day.noticed.length ? `
        <ul class="moment-list notice-list">${day.noticed.map((n) => noticeItem(n, { showDay: false })).join('')}</ul>` : ''}
      ${day.work.length ? `
        <div class="work-list">${day.work.map((w) => workCard({ ...w, date: day.date }, { showDay: false })).join('')}</div>` : ''}
      ${reflections.length ? `
        <dl class="reflections">
          ${reflections.map((p) => `<dt>${esc(p.label)}</dt><dd>${esc(day.reflection[p.key])}</dd>`).join('')}
        </dl>` : ''}
    </article>`;
}
