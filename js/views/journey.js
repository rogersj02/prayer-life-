/**
 * views/journey.js — Your year
 * A year-long journey: how far along you are, how God has shown up and
 * answered prayer, month by month, and the threads (themes) that keep
 * coming back, which may be places God is calling you.
 * Opened from the Journal, Morning and Work screens (#journey).
 */

import { addDays, dayKey, formatDay, parseKey, relativeDay } from '../dates.js';
import { getJourney, listPrayers, prayerRhythm, realDays, setJourneyStart } from '../store.js';
import { collectEntries, findThreads, kindLabel, recurringWords, threadVerse } from '../threads.js';
import { esc, $ } from '../dom.js';

export const title = 'Your year';
export const tab = 'journal'; // which tab to highlight

const YEAR = 365;

export function render(root) {
  const today = dayKey();
  const journey = getJourney();
  const start = journey.start;
  const end = addDays(start, YEAR - 1);
  const dayNo = Math.min(daysBetween(start, today) + 1, YEAR + 1);
  const done = dayNo > YEAR;
  const upTo = today < end ? today : end;

  const days = realDays();
  const { open, answered } = listPrayers();
  const prayers = [...open, ...answered];
  const entries = collectEntries(days, prayers, start, upTo);
  const threads = findThreads(entries);
  const words = recurringWords(entries);

  const inYear = (iso) => { const k = dayKey(new Date(iso)); return k >= start && k <= upTo; };
  const noticedCount = entries.filter((e) => e.kind === 'noticed').length;
  const answeredInYear = answered.filter((p) => inYear(p.answeredAt));
  const workCount = entries.filter((e) => e.kind === 'work').length;
  const prayedCount = days.filter((d) => d.prayed && d.date >= start && d.date <= upTo).length;
  const pct = Math.round((Math.min(dayNo, YEAR) / YEAR) * 100);

  root.innerHTML = `
    <header class="screen-head">
      <p class="eyebrow"><a href="#journal">← Journal</a></p>
      <h1 class="screen-title" tabindex="-1">Your year</h1>
      <p class="lede">A year of noticing how God shows up, answers prayer, and keeps returning to the same places.</p>
    </header>

    <section class="card journey-progress" aria-labelledby="progress-label">
      <h2 class="card-label" id="progress-label">${done ? 'Your year is complete' : `Day ${dayNo} of ${YEAR}`}</h2>
      <div class="progress" role="progressbar" aria-label="Year journey" aria-valuemin="0" aria-valuemax="100"
           aria-valuenow="${pct}" aria-valuetext="${pct} percent through the year">
        <span style="width: ${pct}%"></span>
      </div>
      <p class="muted small">${esc(shortDate(start))} to ${esc(shortDate(end))}</p>
      ${done ? `<button type="button" class="btn btn-primary" id="new-year">Begin a new year today</button>` : ''}
      <details class="import">
        <summary>${journey.set ? 'Change the start day' : 'Choose when your year began'}</summary>
        <p class="muted small">${journey.set ? '' : 'For now it starts from your first entry. '}Pick the day your year began.</p>
        <div class="inline-form">
          <label for="journey-start" class="visually-hidden">Start day</label>
          <input id="journey-start" type="date" value="${esc(start)}" max="${esc(today)}">
          <button type="button" class="btn btn-quiet" id="save-start">Save</button>
        </div>
      </details>
    </section>

    <section aria-labelledby="tally-label">
      <h2 class="section-label" id="tally-label">So far this year</h2>
      <dl class="tally">
        <div><dt>Times God showed up</dt><dd>${noticedCount}</dd></div>
        <div><dt>Prayers answered</dt><dd>${answeredInYear.length}</dd></div>
        <div><dt>Still praying for</dt><dd>${open.length}</dd></div>
        <div><dt>Mornings prayed</dt><dd>${prayedCount}</dd></div>
        <div><dt>Work events</dt><dd>${workCount}</dd></div>
        <div><dt>Things written</dt><dd>${entries.length}</dd></div>
      </dl>
    </section>

    <section aria-labelledby="threads-label">
      <h2 class="section-label" id="threads-label">Threads</h2>
      <p class="muted small">Themes that keep coming up in what you write. One that keeps returning may be a place
        God is at work, or calling you. Open one to see the entries behind it.</p>
      ${threads.length ? threads.slice(0, 6).map(threadCard).join('') : `
        <p class="empty card">Threads appear once a theme comes up at least twice. Keep noting where God shows up,
          what you’re praying for, and how your days go.</p>`}
    </section>

    ${words.length ? `
    <section aria-labelledby="words-label">
      <h2 class="section-label" id="words-label">Words that keep coming up</h2>
      <ul class="word-cloud">
        ${words.map((w) => `<li><a href="#journal" data-search="${esc(w.word)}">${esc(w.word)}
          <span class="muted">${w.count}</span></a></li>`).join('')}
      </ul>
    </section>` : ''}

    <section aria-labelledby="answered-label">
      <h2 class="section-label" id="answered-label">Answered prayers</h2>
      ${answeredInYear.length ? `
      <ul class="moment-list">
        ${answeredInYear.map(answeredItem).join('')}
      </ul>` : `<p class="empty card">When God answers something you’re praying for, mark it on the
        <a href="#pray">Morning</a> screen and it will gather here.</p>`}
    </section>

    <section aria-labelledby="months-label">
      <h2 class="section-label" id="months-label">Month by month</h2>
      ${monthsHtml(entries)}
    </section>
  `;

  $('#save-start', root).addEventListener('click', () => {
    const value = $('#journey-start', root).value;
    if (value) {
      setJourneyStart(value);
      render(root);
      $('#progress-label', root).setAttribute('tabindex', '-1');
      $('#progress-label', root).focus();
    }
  });
  $('#new-year', root)?.addEventListener('click', () => {
    setJourneyStart(today);
    render(root);
  });
  // Tapping a word opens the Journal searching for it.
  root.querySelectorAll('[data-search]').forEach((a) =>
    a.addEventListener('click', () => sessionStorage.setItem('safe-and-seen:search', a.dataset.search)));
}

/** "10 Sept 2026" (locale aware). */
function shortDate(key) {
  return parseKey(key).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "today", "yesterday", or "Friday, 20 November". */
function whenText(key) {
  const rel = relativeDay(key);
  return /^(Today|Yesterday)$/.test(rel) ? rel.toLowerCase() : rel;
}

function daysBetween(a, b) {
  return Math.round((parseKey(b) - parseKey(a)) / 86400000);
}

function threadCard(t) {
  const recent = [...t.entries].reverse().slice(0, 5);
  return `
    <details class="card thread">
      <summary>
        <span class="thread-title">${esc(t.label)}</span>
        <span class="muted small">${t.entries.length} entries · most recently ${esc(whenText(t.last))}</span>
      </summary>
      <p class="thread-words muted small">You wrote: ${t.words.map((w) => `“${esc(w)}”`).join(', ')}</p>
      <p class="thread-question">${esc(t.question)}</p>
      <figure class="verse work-verse">
        <blockquote><p>${esc(threadVerse(t.verses[0]))}</p></blockquote>
        <figcaption>${esc(t.verses[0])} <span class="muted">(NIV)</span></figcaption>
      </figure>
      <ul class="thread-entries">
        ${recent.map((e) => `
          <li>
            <span class="tag tag-${e.kind === 'noticed' || e.kind === 'answered' ? 'notice' : 'space'}">${esc(kindLabel(e.kind))}</span>
            <span class="muted small">${esc(relativeDay(e.date))}</span>
            <p>${esc(e.text)}</p>
          </li>`).join('')}
      </ul>
      ${t.entries.length > recent.length ? `<p class="muted small">and ${t.entries.length - recent.length} more</p>` : ''}
    </details>`;
}

function answeredItem(p) {
  const waited = daysBetween(dayKey(new Date(p.at)), dayKey(new Date(p.answeredAt)));
  const waitText = waited < 1 ? 'Answered the same day' : `Prayed for ${waited} day${waited === 1 ? '' : 's'}`;
  return `
    <li class="moment notice">
      <div class="moment-meta">
        <span class="tag tag-notice">Answered</span>
        <span class="muted">${esc(relativeDay(dayKey(new Date(p.answeredAt))))}</span>
      </div>
      <p class="moment-text"><strong>${esc(p.text)}</strong></p>
      ${p.answer ? `<p class="moment-text">${esc(p.answer)}</p>` : ''}
      <p class="muted small">${esc(waitText)}</p>
    </li>`;
}

/** Months, newest first, with where God showed up and answered prayers. */
function monthsHtml(entries) {
  const months = new Map();
  for (const e of entries) {
    const key = e.date.slice(0, 7);
    if (!months.has(key)) months.set(key, []);
    months.get(key).push(e);
  }
  if (!months.size) return '<p class="empty card">Your months will fill in as you go.</p>';
  return [...months.entries()].reverse().map(([key, list]) => {
    const name = parseKey(`${key}-01`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const signs = list.filter((e) => e.kind === 'noticed' || e.kind === 'answered').reverse();
    const counts = [
      count(list, 'noticed', 'time God showed up', 'times God showed up'),
      count(list, 'answered', 'answered prayer', 'answered prayers'),
      count(list, 'work', 'work event', 'work events'),
    ].filter(Boolean).join(' · ') || `${list.length} entr${list.length === 1 ? 'y' : 'ies'}`;
    return `
      <article class="card month">
        <h3 class="day-title">${esc(name)}</h3>
        <p class="muted small">${esc(counts)}</p>
        ${signs.length ? `<ul class="thread-entries">${signs.map((e) => `
          <li>
            <span class="tag tag-notice">${esc(kindLabel(e.kind))}</span>
            <span class="muted small">${esc(formatDay(e.date))}</span>
            <p>${esc(e.text)}</p>
          </li>`).join('')}</ul>` : ''}
      </article>`;
  }).join('');
}

function count(list, kind, one, many) {
  const n = list.filter((e) => e.kind === kind).length;
  return n ? `${n} ${n === 1 ? one : many}` : '';
}
