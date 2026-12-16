/**
 * views/home.js — Home (#home)
 * Everything at a glance, and where to go next: the season you're in, your
 * day as three steps (Morning, Day, Evening) with the next one lit up, quick
 * ways to note something, your week, what's still open, and your year.
 */

import { addDays, dayKey, formatDay, parseKey } from '../dates.js';
import { getDay, getJourney, listPrayers, listRepents, realDays } from '../store.js';
import { collectEntries } from '../threads.js';
import { prayerForDay } from '../content.js';
import { esc, $ } from '../dom.js';
import { STEPS, dayStatus, dwellCard, go, growthRibbon, nextStep, seasonRibbon } from './flow.js';
import { renderWhere } from './where.js';

export const title = 'Home';

const YEAR = 365;

/** Quick ways in: [label, hash, what to focus or click when it opens]. */
const QUICK = [
  ['♡ Note a moment', '#carry', { focus: '#moment-text' }],
  ['✦ God showed up', '#work', { focus: '#notice-text' }],
  ['✎ Write', '#journal', { focus: '.writer textarea' }],
  ['↺ I went my own way', '#repair', { click: '#repent-new' }],
];

export function render(root) {
  const today = dayKey();
  const hour = new Date().getHours();
  const st = dayStatus(today);
  const next = nextStep(st, hour);
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  root.innerHTML = `
    <header class="screen-head">
      <p class="eyebrow">${esc(formatDay(today))}</p>
      <h1 class="screen-title" tabindex="-1">${greeting}</h1>
    </header>

    ${seasonRibbon()}
    ${growthRibbon()}

    <section class="card day-path" aria-labelledby="path-label">
      <h2 class="card-label" id="path-label">Your day</h2>
      <ol class="path">
        ${STEPS.map((s, i) => step(s, i, st, next)).join('')}
      </ol>
      ${next ? '' : '<p class="path-done">All three done today. Rest well: they are new every morning.</p>'}
    </section>

    ${dwellCard()}

    <section aria-labelledby="quick-label">
      <h2 class="section-label" id="quick-label">Note something now</h2>
      <div class="quick">
        ${QUICK.map(([label], i) => `<button type="button" class="quick-btn" data-quick="${i}">${esc(label)}</button>`).join('')}
      </div>
    </section>

    ${week(today)}

    ${openItems()}

    ${yearCard(today)}

    <div class="card" id="where-box"></div>
  `;

  root.querySelectorAll('[data-quick]').forEach((b) => b.addEventListener('click', () => {
    const [, hash, what] = QUICK[Number(b.dataset.quick)];
    go(hash, what);
  }));
  root.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => {
    sessionStorage.setItem('safe-and-seen:journal-day', b.dataset.day);
    location.hash = '#journal';
  }));
  renderWhere($('#where-box', root));
}

/** One step of the day: done, next (lit up with a button), or still to come. */
function step(s, i, st, next) {
  const done = st[s.key];
  const isNext = s.key === next;
  const c = st.counts;
  const parts = [];
  if (c.moments) parts.push(`${c.moments} moment${c.moments === 1 ? '' : 's'}`);
  if (c.work) parts.push(`${c.work} work event${c.work === 1 ? '' : 's'}`);
  if (c.noticed) parts.push(`God showed up ${c.noticed === 1 ? 'once' : `${c.noticed} times`}`);
  const line = {
    morning: done ? `Prayed the ${prayerForDay(dayKey()).name}` : 'Pray, and take a verse into the day',
    day: done ? parts.join(' · ') : 'Note moments with people, and what’s ahead at work',
    evening: done ? 'Looked back on the day' : 'Three questions, with kindness',
  }[s.key];
  const action = { morning: 'Pray now', day: 'Note a moment', evening: 'Look back' }[s.key];
  return `
    <li class="path-step${done ? ' done' : ''}${isNext ? ' next' : ''}">
      <a href="#${s.route}" class="path-link">
        <span class="path-num" aria-hidden="true">${done ? '✓' : i + 1}</span>
        <span class="path-text"><strong>${s.label}</strong>${done ? '<span class="visually-hidden"> (done)</span>' : ''}
          <span class="small">${esc(line)}</span></span>
        ${isNext ? `<span class="path-go">${action} →</span>` : '<span class="path-chev" aria-hidden="true">›</span>'}
      </a>
    </li>`;
}

/** The last seven days: three dots each (prayed, the day noted, evening). Tap a day to open it in the Journal. */
function week(today) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const cols = days.map((d) => {
    const real = !getDay(d).sample;
    const s = real ? dayStatus(d) : { morning: false, day: false, evening: false };
    const n = [s.morning, s.day, s.evening].filter(Boolean).length;
    const name = parseKey(d).toLocaleDateString(undefined, { weekday: 'short' });
    const label = `${formatDay(d)}: ${[s.morning && 'prayed', s.day && 'noted the day', s.evening && 'evening'].filter(Boolean).join(', ') || 'nothing yet'}`;
    return `<button type="button" class="wk-day${d === today ? ' today' : ''}" data-day="${d}" aria-label="${esc(label)}"${n ? '' : ' data-empty'}>
      <span class="wk-name">${esc(name.slice(0, 2))}</span>
      <span class="wk-dots" aria-hidden="true">
        <i class="${s.morning ? 'on m' : ''}"></i><i class="${s.day ? 'on d' : ''}"></i><i class="${s.evening ? 'on e' : ''}"></i></span>
    </button>`;
  }).join('');
  return `
    <section class="card" aria-labelledby="week-label">
      <h2 class="card-label" id="week-label">This week</h2>
      <div class="week">${cols}</div>
      <p class="wk-key muted small" aria-hidden="true"><i class="on m"></i> Morning <i class="on d"></i> Today <i class="on e"></i> Evening · tap a day to open it</p>
    </section>`;
}

/** Things waiting on you, gently: wrongs to make right, prayers you're carrying. */
function openItems() {
  const repents = listRepents().filter((r) => r.status === 'open').length;
  const { open } = listPrayers();
  const rows = [];
  if (repents) rows.push(`<li><a href="#repair"><span>Still open to make right</span><span class="open-n">${repents}</span></a></li>`);
  rows.push(`<li><a href="#pray"><span>${open.length ? 'Praying for' : 'Add something to pray for'}</span>${open.length ? `<span class="open-n">${open.length}</span>` : '<span aria-hidden="true">›</span>'}</a></li>`);
  rows.push('<li><a href="#timeline"><span>Seasons and events</span><span aria-hidden="true">›</span></a></li>');
  return `
    <section class="card" aria-labelledby="open-label">
      <h2 class="card-label" id="open-label">Carrying</h2>
      <ul class="open-list">${rows.join('')}</ul>
    </section>`;
}

/** Day N of the year, and how God has shown up so far. */
function yearCard(today) {
  const { start } = getJourney();
  const end = addDays(start, YEAR - 1);
  const upTo = today < end ? today : end;
  const dayNo = Math.min(Math.round((parseKey(today) - parseKey(start)) / 864e5) + 1, YEAR);
  const pct = Math.round((dayNo / YEAR) * 100);
  const { open, answered } = listPrayers();
  const entries = collectEntries(realDays(), [...open, ...answered], start, upTo);
  const inYear = (iso) => { const k = dayKey(new Date(iso)); return k >= start && k <= upTo; };
  const stats = [
    ['God showed up', entries.filter((e) => e.kind === 'noticed').length],
    ['Prayed for me', entries.filter((e) => e.showedUp === 'prayedfor').length],
    ['Answered', answered.filter((p) => inYear(p.answeredAt)).length],
  ];
  return `
    <a class="card year-mini" href="#journey">
      <span class="card-label">Your year · Day ${dayNo} of ${YEAR}</span>
      <span class="progress" aria-hidden="true"><span style="width: ${pct}%"></span></span>
      <span class="year-stats">${stats.map(([l, n]) => `<span><strong>${n}</strong> ${esc(l)}</span>`).join('')}</span>
      <span class="small">Threads, legacy and seasons →</span>
    </a>`;
}
