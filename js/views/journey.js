/**
 * views/journey.js — Your year
 * A year-long journey: how far along you are, how God has shown up and
 * answered prayer, month by month, and the threads (themes) that keep
 * coming back, which may be places God is calling you.
 * Opened from the Journal, Morning and Work screens (#journey).
 */

import { addDays, dayKey, formatDay, parseKey, relativeDay } from '../dates.js';
import { getJourney, listPrayers, listRepents, prayerRhythm, realDays, setJourneyStart } from '../store.js';
import {
  PARTS, THREADS, collectEntries, findThreads, kindLabel, recurringWords, threadVerse,
} from '../threads.js';
import { esc, $ } from '../dom.js';
import { renderCounsel } from './counsel.js';
import { openShare } from './share.js';
import { growthRibbon, seasonRibbon } from './flow.js';
import { MOMENT_KINDS, prayerForDay } from '../content.js';
import { countKinds } from '../moment-kinds.js';

/**
 * "How I showed up" this year. Each moment counts once in the total and once
 * under each thing chosen, and once in each group it touches.
 */
function showedUpHtml(moments) {
  if (!moments.length) return '';
  const { total, byKind, byTone } = countKinds(moments);
  const n = (x, one, many) => `${x} ${x === 1 ? one : many}`;
  const row = (tone, title) => {
    const keys = Object.keys(MOMENT_KINDS).filter((k) => MOMENT_KINDS[k].tone === tone && byKind.has(k));
    if (!keys.length) return '';
    return `<li><strong>${esc(title)}: ${n(byTone[tone], 'moment', 'moments')}</strong>
      <span class="muted">${keys.map((k) => `${esc(MOMENT_KINDS[k].short)} ${byKind.get(k)}`).join(' · ')}</span></li>`;
  };
  return `
    <section aria-labelledby="showed-label">
      <h2 class="section-label" id="showed-label">How I showed up</h2>
      <div class="card showed-up">
        <p>${n(total, 'moment', 'moments')} noted this year.</p>
        <ul class="showed-up-list">
          ${row('open', 'Made room')}${row('closed', 'Hard moments')}${row('grace', 'Done for me')}${row('neutral', 'Just noted')}
        </ul>
        <p class="muted small">A moment with several choices counts once in the total and once under each choice,
          so the groups can add up to more than the total.</p>
      </div>
    </section>`;
}

export const title = 'Your year';
export const tab = 'journey'; // which tab to highlight

const YEAR = 365;
let openTile = ''; // the tally tile that's open, kept while the app is open
let showAll = false;
const EDITABLE = new Set(['moment', 'noticed', 'work', 'entry', 'page', 'repent']);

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
  const threads = findThreads(entries, 1); // every area that has come up at least once
  const words = recurringWords(entries);

  const inYear = (iso) => { const k = dayKey(new Date(iso)); return k >= start && k <= upTo; };
  const answeredInYear = answered.filter((p) => inYear(p.answeredAt));
  const pct = Math.round((Math.min(dayNo, YEAR) / YEAR) * 100);

  // What's behind each number on the tally, newest first.
  const newest = (list) => [...list].sort((a, b) => String(b.at || b.date).localeCompare(String(a.at || a.date)));
  const prayedDays = days.filter((d) => d.prayed && d.date >= start && d.date <= upTo);
  const tiles = {
    noticed: { label: 'Times God showed up', empty: 'Note where God showed up on the Work screen.',
      items: newest(entries.filter((e) => e.kind === 'noticed')) },
    prayedfor: { label: 'Times someone prayed for me', empty: 'On Today, note a moment and choose “🙏 They prayed for me”.',
      items: newest(entries.filter((e) => e.showedUp === 'prayedfor')) },
    answered: { label: 'Prayers answered', empty: 'Mark a prayer answered on the Morning screen.',
      items: newest(answeredInYear.map((p) => ({ date: dayKey(new Date(p.answeredAt)), at: p.answeredAt, kind: 'answered', text: p.text, note: p.answer }))) },
    open: { label: 'Still praying for', empty: 'Add what you’re praying for on the Morning screen.',
      items: newest(open.map((p) => ({ date: dayKey(new Date(p.at)), at: p.at, kind: 'prayer', text: p.text }))) },
    prayed: { label: 'Mornings prayed', empty: 'Pray the day’s prayer on the Morning screen.',
      items: newest(prayedDays.map((d) => ({ date: d.date, kind: 'prayed', text: `Prayed the ${prayerForDay(d.date).name}` }))) },
    work: { label: 'Work events', empty: 'Open a work event on the Work screen.',
      items: newest(entries.filter((e) => e.kind === 'work')) },
    written: { label: 'Things written', empty: 'Everything you write gathers here.', items: newest(entries) },
  };
  if (openTile && !tiles[openTile]) openTile = '';

  root.innerHTML = `
    <header class="screen-head">
      <h1 class="screen-title" tabindex="-1">Your year</h1>
      <p class="lede">A year of noticing how God shows up, answers prayer, and keeps returning to the same places.</p>
    </header>

    ${seasonRibbon()}
    ${growthRibbon()}

    <p><a class="btn btn-primary btn-wide btn-god" href="#timeline">✦ God showing up this year</a></p>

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
      <div class="tally-top">
        <p class="muted small tally-hint">Tap a number to see what’s behind it.</p>
        <button type="button" class="btn btn-quiet btn-small" id="share-year">↗ Share</button>
      </div>
      <ul class="tally tally-tiles">
        ${Object.entries(tiles).map(([key, t]) => `
          <li><button type="button" class="tile" data-tile="${key}" aria-expanded="${openTile === key}"
            aria-controls="tally-detail"><span class="tile-label">${esc(t.label)}</span>
            <span class="tile-num">${t.items.length}</span></button></li>`).join('')}
      </ul>
      <div id="tally-detail" class="card tally-detail" role="region" aria-live="polite"${openTile ? '' : ' hidden'}></div>
    </section>

    ${showedUpHtml(days.filter((d) => d.date >= start && d.date <= upTo).flatMap((d) => d.moments))}

    <section aria-labelledby="threads-label">
      <h2 class="section-label" id="threads-label">Threads</h2>
      <p class="muted small">The areas that keep coming up in what you write. One that keeps returning may be a place
        God is at work, or calling you. Open one to see the entries behind it.</p>
      ${threads.length ? threads.slice(0, 6).map(threadCard).join('') : `
        <p class="empty card">Threads appear as you write. Keep noting where God shows up, what you’re praying for,
          and what’s going on in life.</p>`}
      ${threads.length > 6 ? `
        <details class="more-threads" id="more-threads">
          <summary>${threads.length - 6} more area${threads.length - 6 === 1 ? '' : 's'}</summary>
          ${threads.slice(6).map(threadCard).join('')}
        </details>` : ''}
    </section>

    <section aria-labelledby="areas-label">
      <h2 class="section-label" id="areas-label">Areas of your legacy</h2>
      <p class="muted small">Drawn from <cite>Leaving a Legacy</cite>. The number is how many times each has come up
        this year. Tap one to open it. The quiet ones may be worth praying about too.</p>
      ${areasHtml(threads)}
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

    <section aria-labelledby="counsel-label" id="counsel"></section>

    <section aria-labelledby="repair-label">
      <h2 class="section-label" id="repair-label">Repentance &amp; repair</h2>
      ${repairSummary(start, upTo)}
    </section>

    <section aria-labelledby="months-label">
      <h2 class="section-label" id="months-label">Month by month</h2>
      ${monthsHtml(entries)}
    </section>
  `;

  renderCounsel($('#counsel', root));

  // Share: one phone-sized picture of the celebrations (with a preview first).
  $('#share-year', root).addEventListener('click', () => {
    const stats = [
      { icon: '✦', n: tiles.noticed.items.length, label: tiles.noticed.items.length === 1 ? 'time God showed up' : 'times God showed up' },
      { icon: '🙏', n: tiles.prayedfor.items.length, label: tiles.prayedfor.items.length === 1 ? 'time someone prayed for me' : 'times someone prayed for me' },
      { icon: '✓', n: tiles.answered.items.length, label: tiles.answered.items.length === 1 ? 'prayer answered' : 'prayers answered' },
      { icon: '☀', n: tiles.prayed.items.length, label: tiles.prayed.items.length === 1 ? 'morning prayed' : 'mornings prayed' },
    ];
    const counted = stats.filter((s) => s.n > 0); // celebrate what's there; zeros stay off the picture
    const when = (d) => relativeDay(d);
    const highlights = [
      ...tiles.answered.items.map((e) => ({ at: e.at, icon: '✓', text: e.note ? `${e.text}: ${e.note}` : e.text, when: `Answered · ${when(e.date)}` })),
      ...tiles.noticed.items.map((e) => ({ at: e.at, icon: '✦', text: e.text, when: when(e.date) })),
      ...tiles.prayedfor.items.map((e) => ({ at: e.at, icon: '🙏', text: `${e.who} prayed for me${e.text ? `: ${e.text}` : ''}`, when: when(e.date) })),
    ].sort((a, b) => String(b.at).localeCompare(String(a.at)));
    openShare({ sub: `Day ${Math.min(dayNo, YEAR)} of ${YEAR}`, stats: counted.length ? counted : stats, highlights });
  });

  // Tally tiles: tap one to see the things behind the number; tap again to close.
  const detail = $('#tally-detail', root);
  const showTile = () => {
    root.querySelectorAll('[data-tile]').forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.tile === openTile)));
    detail.hidden = !openTile;
    if (!openTile) { detail.innerHTML = ''; return; }
    const t = tiles[openTile];
    const shown = showAll ? t.items : t.items.slice(0, 10);
    detail.innerHTML = `
      <div class="tally-detail-head">
        <h3 class="card-label" id="tally-detail-h" tabindex="-1">${esc(t.label)} · ${t.items.length}</h3>
        <button type="button" class="link-button" data-tile-close>Close</button>
      </div>
      ${t.items.length ? `<ul class="tile-list">${shown.map((e) => `
        <li>
          <p class="muted small">${esc(relativeDay(e.date))}${
            openTile === 'written' && kindLabel(e.kind) ? ` · ${esc(kindLabel(e.kind))}` : ''}${e.who ? ` · ${esc(e.who)}` : ''}</p>
          <p class="tile-text">${esc(e.kind === 'reflection' && e.prompt ? `${e.prompt} ${e.text}` : e.text)}</p>
          ${e.note ? `<p class="moment-note">${esc(e.note)}</p>` : ''}
          ${EDITABLE.has(e.kind) && e.id ? `<button type="button" class="link-button edit-link" data-edit-item="${esc(e.id)}">Edit</button>` : ''}
        </li>`).join('')}</ul>
        ${t.items.length > shown.length ? `<p><button type="button" class="btn btn-quiet btn-small" data-tile-all>Show all ${t.items.length}</button></p>` : ''}`
        : `<p class="muted">Nothing yet. ${esc(t.empty)}</p>`}`;
    $('[data-tile-close]', detail).addEventListener('click', () => {
      const was = openTile;
      openTile = '';
      showTile();
      root.querySelector(`[data-tile="${was}"]`)?.focus();
    });
    $('[data-tile-all]', detail)?.addEventListener('click', () => { showAll = true; showTile(); });
  };
  root.querySelectorAll('[data-tile]').forEach((b) => b.addEventListener('click', () => {
    openTile = openTile === b.dataset.tile ? '' : b.dataset.tile;
    showAll = false;
    showTile();
    if (openTile) {
      detail.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }));
  showTile();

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
  // Tapping an area opens its thread.
  root.querySelectorAll('[data-open-thread]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const card = $(`#thread-${CSS.escape(a.dataset.openThread)}`, root);
      if (!card) return;
      const more = card.closest('#more-threads');
      if (more) more.open = true;
      card.open = true;
      card.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      card.querySelector('summary').focus({ preventScroll: true });
    }));
  // Tapping a word opens the Journal searching for it.
  root.querySelectorAll('[data-search]').forEach((a) =>
    a.addEventListener('click', () => sessionStorage.setItem('safe-and-seen:search', a.dataset.search)));
}

/** This year's record of going my own way and making it right. */
function repairSummary(start, upTo) {
  const list = listRepents().filter((r) => r.date >= start && r.date <= upTo);
  if (!list.length) {
    return `<p class="empty card">When you go your own way and make it right, it’s kept on the
      <a href="#repair">Repentance &amp; repair</a> page and counted here.</p>`;
  }
  const n = (s) => list.filter((r) => r.status === s).length;
  return `
    <div class="card">
      <dl class="tally">
        <div><dt>Made right</dt><dd>${n('repaired')}</dd></div>
        <div><dt>Left with God</dt><dd>${n('god')}</dd></div>
        <div><dt>Still open</dt><dd>${n('open')}</dd></div>
      </dl>
      <p class="card-foot"><a href="#repair">Open Repentance &amp; repair →</a></p>
    </div>`;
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

/** Every area, grouped by the book's parts, with how often each has come up. */
function areasHtml(threads) {
  const counts = new Map(threads.map((t) => [t.key, t.entries.length]));
  return PARTS.map((part) => `
    <div class="area-part">
      <h3 class="area-part-title">${esc(part.label)}</h3>
      <ul class="area-list">
        ${THREADS.filter((t) => t.part === part.key).map((t) => {
          const n = counts.get(t.key) || 0;
          return n
            ? `<li><a href="#journey" class="area area-on" data-open-thread="${esc(t.key)}">${esc(t.label)}
                <span class="area-count">${n}</span></a></li>`
            : `<li><span class="area">${esc(t.label)}</span></li>`;
        }).join('')}
      </ul>
    </div>`).join('');
}

function threadCard(t) {
  const recent = [...t.entries].reverse().slice(0, 5);
  const part = PARTS.find((p) => p.key === t.part);
  return `
    <details class="card thread" id="thread-${esc(t.key)}">
      <summary>
        <span class="thread-part muted small">${esc(part ? part.label : '')}</span>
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

