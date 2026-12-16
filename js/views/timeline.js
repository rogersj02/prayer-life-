/**
 * views/timeline.js — God showing up: the year on a timeline (#timeline)
 * Month by month: where God showed up, the areas of repentance, and the
 * themes that kept coming back, lined up under your own life events
 * (a trip, the holidays, a busy season) so you can see whether certain
 * times of year go with certain patterns. Tap any square to see what's behind it.
 */

import { DRIVERS, SEASONS, prayerForDay } from '../content.js';
import { addDays, dayKey, formatDay, parseKey } from '../dates.js';
import {
  addLifeEvent, listLifeEvents, listPrayers, listRepents, realDays, removeLifeEvent, tripDays,
} from '../store.js';
import { collectEntries, findThreads } from '../threads.js';
import { esc, $, flash, toast } from '../dom.js';
import { countKinds } from '../moment-kinds.js';
import { openEventEditor, seasonFields, stillGoingField, wireSeasonFields } from './edit.js';

export const title = 'God showing up';
export const tab = 'journey'; // part of Your year

const MONTHS = Array.from({ length: 12 }, (_, i) =>
  new Date(2000, i, 1).toLocaleDateString(undefined, { month: 'short' }));
const MONTHS_LONG = Array.from({ length: 12 }, (_, i) =>
  new Date(2000, i, 1).toLocaleDateString(undefined, { month: 'long' }));

let year = new Date().getFullYear();
let picked = null; // { row, month } whose entries are shown

export function render(root) {
  const thisYear = new Date().getFullYear();
  const data = gather(year);
  const events = listLifeEvents().filter((e) => e.start.slice(0, 4) <= String(year) && e.end.slice(0, 4) >= String(year));

  root.innerHTML = `
    <header class="screen-head">
      <p class="eyebrow"><a href="#journey">← Your year</a></p>
      <h1 class="screen-title" tabindex="-1">God showing up</h1>
      <p class="lede">Your year on one page: where God showed up, where you went your own way, and the themes
        that kept returning. Add the seasons of your life to see if they line up.</p>
    </header>

    <div class="year-nav">
      <button type="button" class="btn btn-quiet btn-small" data-year="-1" aria-label="Previous year">‹</button>
      <h2 class="year-title" id="year-title">${year}</h2>
      <button type="button" class="btn btn-quiet btn-small" data-year="1" aria-label="Next year"
        ${year >= thisYear ? 'disabled' : ''}>›</button>
    </div>

    ${insights(data, events)}

    <section class="card timeline-card" aria-labelledby="tl-label">
      <h2 class="card-label" id="tl-label">Month by month</h2>
      <p class="muted small">Darker squares mean more entries that month. Tap a square to see them.</p>
      <div class="tl-scroll">
        <table class="tl">
          <caption class="visually-hidden">${year}, month by month. Each cell is how many entries that month.</caption>
          <thead><tr><th scope="col"><span class="visually-hidden">Row</span></th>
            ${MONTHS.map((m, i) => `<th scope="col" abbr="${esc(MONTHS_LONG[i])}">${esc(m.slice(0, 1))}</th>`).join('')}</tr></thead>
          ${events.length ? `<tbody class="tl-events">
            <tr class="tl-group"><th scope="rowgroup" colspan="13">Life events</th></tr>
            ${events.map(eventRow).join('')}</tbody>` : ''}
          ${group('God showing up', 'god', data.god, data.godMax)}
          ${group('Areas of repentance', 'rep', data.rep, data.repMax,
            'Log a time you went your own way on the Repentance & repair page, and it shows here.')}
          ${group('Themes', 'theme', data.themes, data.themeMax,
            'Themes from Leaving a Legacy show here as you write.')}
        </table>
      </div>
      <div class="tl-legend" aria-hidden="true">
        <span>Fewer</span>
        ${[1, 2, 3].map((l) => `<span class="tl-swatch god l${l}"></span>`).join('')}
        <span class="muted">God</span>
        ${[1, 2, 3].map((l) => `<span class="tl-swatch rep l${l}"></span>`).join('')}
        <span class="muted">Repentance</span>
        <span>More</span>
      </div>
    </section>

    <div id="tl-detail" aria-live="polite"></div>

    ${travelCompare()}

    <section class="card" aria-labelledby="ev-label">
      <h2 class="card-label" id="ev-label">Seasons and events</h2>
      <p class="muted small">A trip, the holidays, a busy stretch at work, a hard season. They appear as bars across
        the top of the timeline. Name the kind of season (grief, waiting, rest...) and its bar takes a soft colour.</p>
      ${events.length ? `<ul class="ev-list">${events.map((e) => `
        <li><span class="ev-what"><strong>${mark(e)}${esc(e.name)}</strong>
            <span class="muted small">${esc(rangeText(e))}${e.season ? ` · ${esc(SEASONS[e.season].label)}` : ''}</span>
            ${e.note ? `<span class="ev-note small">${esc(e.note)}</span>` : ''}</span>
          <span class="ev-actions"><button type="button" class="link-button" data-edit-event="${esc(e.id)}"
            aria-label="Edit ${esc(e.name)}">Edit</button>
          <button type="button" class="link-button" data-remove-event="${esc(e.id)}"
            aria-label="Remove ${esc(e.name)}">Remove</button></span></li>`).join('')}</ul>` : ''}
      <form id="ev-form" class="ev-form" novalidate>
        <div class="field">
          <label for="ev-kind">Kind</label>
          <select id="ev-kind">
            <option value="">A season or event</option>
            <option value="work">A work trip</option>
            <option value="personal">A personal trip</option>
          </select>
        </div>
        <div class="field">
          <label for="ev-name">Name</label>
          <input id="ev-name" type="text" maxlength="80" autocomplete="off" placeholder="e.g. Christmas break" aria-describedby="ev-error">
        </div>
        ${seasonFields('ev')}
        <div class="ev-dates">
          <div class="field"><label for="ev-start">From</label><input id="ev-start" type="date"></div>
          <div class="field"><label for="ev-end">To <span class="muted">(optional)</span></label><input id="ev-end" type="date"></div>
        </div>
        ${stillGoingField('ev')}
        <p class="field-error" id="ev-error" aria-live="polite"></p>
        <button type="submit" class="btn btn-primary">Add to the timeline</button>
      </form>
      <p class="status" id="ev-status" role="status"></p>
    </section>
  `;

  root.querySelectorAll('[data-year]').forEach((b) => b.addEventListener('click', () => {
    year += Number(b.dataset.year);
    picked = null;
    render(root);
    $(`[data-year="${b.dataset.year}"]`, root)?.focus();
  }));
  root.querySelectorAll('[data-cell]').forEach((b) => b.addEventListener('click', () => {
    const [row, month] = b.dataset.cell.split('|');
    picked = picked && picked.row === row && picked.month === Number(month) ? null : { row, month: Number(month) };
    showDetail(root, data);
    root.querySelectorAll('[data-cell]').forEach((c) => c.setAttribute('aria-pressed', String(c === b && Boolean(picked))));
  }));
  showDetail(root, data);

  const form = $('#ev-form', root);
  wireSeasonFields(form, 'ev');
  $('#ev-start', root).value = `${year}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const kind = $('#ev-kind', root).value;
    const name = $('#ev-name', root).value.trim() || (kind === 'work' ? 'Work trip' : kind === 'personal' ? 'Personal trip' : '');
    const start = $('#ev-start', root).value;
    const ongoing = !kind && $('#ev-ongoing', root).checked;
    const end = ongoing ? start : $('#ev-end', root).value || start;
    const error = $('#ev-error', root);
    if (!name) { error.textContent = 'Give it a name.'; $('#ev-name', root).focus(); return; }
    if (!start) { error.textContent = 'Choose when it started.'; $('#ev-start', root).focus(); return; }
    if (end < start) { error.textContent = 'It needs to end after it starts.'; $('#ev-end', root).focus(); return; }
    addLifeEvent({
      name, start, end, kind, ongoing,
      season: kind ? '' : $('#ev-season', root).value, note: kind ? '' : $('#ev-note', root).value,
    });
    if (start.slice(0, 4) !== String(year)) year = Number(start.slice(0, 4));
    render(root);
    flash($('#ev-status', root), `Added “${name}” to the timeline.`);
    toast('Added to the timeline');
    $('#ev-name', root).focus();
  });
  root.querySelectorAll('[data-edit-event]').forEach((b) => b.addEventListener('click', () => {
    const ev = listLifeEvents().find((x) => x.id === b.dataset.editEvent);
    if (ev) openEventEditor(ev, () => render(root));
  }));
  root.querySelectorAll('[data-remove-event]').forEach((b) => b.addEventListener('click', () => {
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Tap again to remove'; return; }
    removeLifeEvent(b.dataset.removeEvent);
    render(root);
    flash($('#ev-status', root), 'Removed.');
    $('#ev-label', root).setAttribute('tabindex', '-1');
    $('#ev-label', root).focus();
  }));
}

/* ---------- data ---------- */

/** Rows of { key, label, months: [12 lists of items] } for each group, and the busiest cell in each. */
function gather(y) {
  const start = `${y}-01-01`;
  const end = `${y}-12-31`;
  const { open, answered } = listPrayers();
  const days = realDays();
  const entries = collectEntries(days, [...open, ...answered], start, end);
  const blank = () => Array.from({ length: 12 }, () => []);
  const month = (date) => Number(date.slice(5, 7)) - 1;
  const row = (key, label) => ({ key, label, months: blank() });

  const showed = row('god:noticed', 'God showed up');
  const ans = row('god:answered', 'Prayer answered');
  const prayedFor = row('god:prayedfor', 'Someone prayed for me');
  const right = row('god:repaired', 'Made right');
  const prayed = row('god:prayed', 'Mornings prayed');
  for (const e of entries) {
    if (e.kind === 'noticed') showed.months[month(e.date)].push(e);
    if (e.kind === 'answered') ans.months[month(e.date)].push(e);
    if (e.showedUp === 'prayedfor') prayedFor.months[month(e.date)].push({ ...e, text: `${e.who}: ${e.text}` });
  }
  for (const d of days) if (d.prayed && d.date >= start && d.date <= end) prayed.months[month(d.date)].push({ date: d.date, kind: 'prayed', text: `Prayed the ${prayerForDay(d.date).name}` });

  const repents = listRepents();
  const rep = new Map();
  const all = row('rep:all', 'All times');
  for (const r of repents) {
    if (r.repair?.at && r.status === 'repaired') {
      const k = dayKey(new Date(r.repair.at));
      if (k >= start && k <= end) right.months[month(k)].push({ date: k, kind: 'repaired', text: r.repair.text || r.text });
    }
    if (r.date < start || r.date > end) continue;
    const item = { date: r.date, kind: 'repent', text: r.text, who: r.who };
    all.months[month(r.date)].push(item);
    for (const d of r.drivers.length ? r.drivers : ['none']) {
      if (!rep.has(d)) rep.set(d, row(`rep:${d}`, d === 'none' ? 'Not tagged' : DRIVERS[d]));
      rep.get(d).months[month(r.date)].push(item);
    }
  }
  const total = (r) => r.months.reduce((n, m) => n + m.length, 0);
  const repRows = [...rep.values()].sort((a, b) => total(b) - total(a));

  const themeRows = findThreads(entries, 1).slice(0, 8).map((t) => {
    const r = row(`theme:${t.key}`, t.label);
    for (const e of t.entries) r.months[month(e.date)].push(e);
    return r;
  });

  const god = [showed, prayedFor, ans, right, prayed].filter((r) => total(r) || r === showed);
  const repList = repRows.length ? [all, ...repRows] : [];
  const max = (rows) => Math.max(1, ...rows.flatMap((r) => r.months.map((m) => m.length)));
  return {
    god, godMax: max(god.filter((r) => r !== prayed)),
    rep: repList, repMax: max(repRows.length ? [all] : []),
    themes: themeRows, themeMax: max(themeRows),
    rows: new Map([...god, ...repList, ...themeRows].map((r) => [r.key, r])),
    total,
  };
}

/* ---------- drawing ---------- */

function group(title, tone, rows, max, empty = '') {
  if (!rows.length) {
    return `<tbody><tr class="tl-group"><th scope="rowgroup" colspan="13">${esc(title)}</th></tr>
      <tr><td colspan="13" class="muted small tl-empty">${esc(empty)}</td></tr></tbody>`;
  }
  return `<tbody>
    <tr class="tl-group"><th scope="rowgroup" colspan="13">${esc(title)}</th></tr>
    ${rows.map((r) => {
      // Mornings prayed are counted per day (up to ~31), so they get their own scale.
      const rowMax = r.key === 'god:prayed' ? 31 : max;
      return `<tr>
        <th scope="row"><span class="tl-label">${esc(r.label)}</span></th>
        ${r.months.map((list, i) => {
          const n = list.length;
          const level = n ? Math.min(3, Math.ceil((n / rowMax) * 3)) : 0;
          return `<td><button type="button" class="tl-cell ${tone} l${level}" data-cell="${esc(r.key)}|${i}"
            aria-pressed="false" aria-label="${esc(`${MONTHS_LONG[i]}: ${r.label}, ${n}`)}"
            ${n ? '' : 'disabled'}>${n || ''}</button></td>`;
        }).join('')}
      </tr>`;
    }).join('')}
  </tbody>`;
}

function eventRow(e) {
  const cells = MONTHS.map((_, i) => {
    const mStart = `${year}-${String(i + 1).padStart(2, '0')}-01`;
    const mEnd = `${year}-${String(i + 1).padStart(2, '0')}-31`;
    const on = e.start <= mEnd && e.end >= mStart;
    const prevOn = i > 0 && e.start <= `${year}-${String(i).padStart(2, '0')}-31` && e.end >= `${year}-${String(i).padStart(2, '0')}-01`;
    const nextOn = i < 11 && e.start <= `${year}-${String(i + 2).padStart(2, '0')}-31` && e.end >= `${year}-${String(i + 2).padStart(2, '0')}-01`;
    return `<td>${on ? `<span class="tl-bar${e.kind ? ' trip' : ''}${e.season ? ` season-${e.season}` : ''}${prevOn ? ' join-l' : ''}${nextOn ? ' join-r' : ''}"></span>` : ''}</td>`;
  }).join('');
  return `<tr><th scope="row" title="${esc(rangeText(e))}"><span class="tl-label">${mark(e)}${esc(e.name)}</span></th>${cells}</tr>`;
}

function showDetail(root, data) {
  const box = $('#tl-detail', root);
  if (!picked) { box.innerHTML = ''; return; }
  const r = data.rows.get(picked.row);
  const list = r ? [...r.months[picked.month]].sort((a, b) => String(a.date).localeCompare(String(b.date))) : [];
  const overlapping = listLifeEvents().filter((e) => {
    const mStart = `${year}-${String(picked.month + 1).padStart(2, '0')}-01`;
    const mEnd = `${year}-${String(picked.month + 1).padStart(2, '0')}-31`;
    return e.start <= mEnd && e.end >= mStart;
  });
  box.innerHTML = `
    <section class="card tl-detail" aria-labelledby="tl-detail-h">
      <h2 class="card-label" id="tl-detail-h">${esc(MONTHS_LONG[picked.month])} ${year} · ${esc(r ? r.label : '')}</h2>
      ${overlapping.length ? `<p class="muted small">During: ${esc(overlapping.map((e) => e.name).join(', '))}</p>` : ''}
      <ul class="thread-entries">
        ${list.slice(0, 30).map((e) => `
          <li><span class="muted small">${esc(formatDay(e.date))}${e.who ? ` · ${esc(e.who)}` : ''}</span>
            <p>${esc(e.text)}</p></li>`).join('')}
      </ul>
      ${list.length > 30 ? `<p class="muted small">and ${list.length - 30} more</p>` : ''}
    </section>`;
}

/**
 * Home vs work trips vs personal trips, as an average per week, over every
 * day since you started (this year). Days with nothing written still count.
 */
function travelCompare() {
  const trips = tripDays();
  const days = realDays();
  const yStart = `${year}-01-01`;
  const yEnd = `${year}-12-31`;
  const first = days.map((d) => d.date).filter((d) => d >= yStart).sort()[0];
  const today = dayKey();
  const last = today < yEnd ? today : yEnd;
  const hasTrips = [...trips.keys()].some((d) => d >= yStart && d <= yEnd);
  if (!first || !hasTrips) {
    return `<section class="card" aria-labelledby="travel-label">
      <h2 class="card-label" id="travel-label">Home and away</h2>
      <p class="muted small">Tap Work trip or Personal trip on Morning or Today when you travel (or add a past trip
        below). Then you’ll see here how your days away compare with your days at home.</p>
    </section>`;
  }
  const where = (d) => trips.get(d) || 'home';
  const groups = { home: blankStats(), work: blankStats(), personal: blankStats() };
  for (let d = first; d <= last; d = addDays(d, 1)) groups[where(d)].days += 1;
  const byDate = new Map(days.map((d) => [d.date, d]));
  for (const [date, day] of byDate) {
    if (date < first || date > last) continue;
    const g = groups[where(date)];
    g.noticed += day.noticed.length;
    g.prayed += day.prayed ? 1 : 0;
    const tones = countKinds(day.moments).byTone; // a moment counts once in each group it touches
    g.closed += tones.closed;
    g.open += tones.open;
    g.repents += day.repents.length;
    g.written += day.entries.filter((e) => e.text.trim()).length + day.pages.length;
  }
  const cols = [['home', 'Home'], ['work', 'Work trips'], ['personal', 'Personal trips']].filter(([k]) => groups[k].days);
  const rate = (g, n) => (g.days ? (n / g.days) * 7 : 0);
  const fmt = (x) => (x >= 10 ? Math.round(x) : Math.round(x * 10) / 10).toString();
  const ROWS = [
    ['Times God showed up', 'noticed'],
    ['Times I went my own way', 'repents'],
    ['Moments I shut down or pushed', 'closed'],
    ['Moments I made room', 'open'],
    ['Journal entries and pages', 'written'],
  ];
  const away = cols.filter(([k]) => k !== 'home');
  const notes = [];
  if (groups.home.days) {
    for (const [k, label] of away) {
      const g = groups[k];
      const h = groups.home;
      const rp = rate(g, g.repents) - rate(h, h.repents);
      const gs = rate(g, g.noticed) - rate(h, h.noticed);
      if (Math.abs(rp) >= 0.5) notes.push(`On ${label.toLowerCase()} you went your own way ${rp > 0 ? 'more' : 'less'} often than at home.`);
      if (Math.abs(gs) >= 0.5) notes.push(`You noticed God showing up ${gs > 0 ? 'more' : 'less'} on ${label.toLowerCase()}.`);
    }
  }
  return `
    <section class="card" aria-labelledby="travel-label">
      <h2 class="card-label" id="travel-label">Home and away</h2>
      <p class="muted small">Average per week in ${year}, so short trips compare fairly with long stretches at home.</p>
      <div class="tl-scroll">
        <table class="travel-table">
          <thead><tr><th scope="col">Per week</th>${cols.map(([, l]) => `<th scope="col">${esc(l)}</th>`).join('')}</tr></thead>
          <tbody>
            <tr><th scope="row">Days</th>${cols.map(([k]) => `<td>${groups[k].days}</td>`).join('')}</tr>
            ${ROWS.map(([label, key]) => {
              const vals = cols.map(([k]) => rate(groups[k], groups[k][key]));
              const top = Math.max(...vals);
              return `<tr><th scope="row">${esc(label)}</th>${vals.map((v) =>
                `<td${cols.length > 1 && v === top && v > 0 ? ' class="more"' : ''}>${fmt(v)}</td>`).join('')}</tr>`;
            }).join('')}
            <tr><th scope="row">Mornings prayed</th>${cols.map(([k]) =>
              `<td>${Math.round((groups[k].prayed / groups[k].days) * 100)}%</td>`).join('')}</tr>
          </tbody>
        </table>
      </div>
      ${notes.length ? `<p>${esc(notes.join(' '))}</p>` : ''}
      ${away.some(([k]) => groups[k].days < 5) ? '<p class="muted small">With only a few days away so far, these will settle as you travel more.</p>' : ''}
    </section>`;
}

function blankStats() {
  return { days: 0, noticed: 0, prayed: 0, closed: 0, open: 0, repents: 0, written: 0 };
}

/** A few plain sentences: the busiest months, and which seasons they fall in. */
function insights(data, events) {
  const busiest = (rows) => {
    const sums = Array.from({ length: 12 }, (_, i) => rows.reduce((n, r) => n + r.months[i].length, 0));
    const top = Math.max(...sums);
    if (!top) return null;
    return { months: sums.map((n, i) => (n === top ? i : -1)).filter((i) => i >= 0), n: top };
  };
  const during = (months) => {
    const names = new Set();
    for (const i of months) {
      const mStart = `${year}-${String(i + 1).padStart(2, '0')}-01`;
      const mEnd = `${year}-${String(i + 1).padStart(2, '0')}-31`;
      for (const e of events) if (e.start <= mEnd && e.end >= mStart) names.add(e.name);
    }
    return names.size ? `, during ${[...names].join(', ')}` : '';
  };
  const names = (months) => months.map((i) => MONTHS_LONG[i]).join(' and ');
  const god = busiest(data.god.filter((r) => r.key === 'god:noticed' || r.key === 'god:answered'));
  const rep = busiest(data.rep.filter((r) => r.key === 'rep:all'));
  const lines = [];
  if (god) lines.push(`God showed up most in <strong>${esc(names(god.months))}</strong> (${god.n})${esc(during(god.months))}.`);
  if (rep) lines.push(`You went your own way most in <strong>${esc(names(rep.months))}</strong> (${rep.n})${esc(during(rep.months))}.`);
  const topDriver = data.rep.filter((r) => r.key !== 'rep:all' && r.key !== 'rep:none')[0];
  if (topDriver) lines.push(`The most common driver was <strong>${esc(topDriver.label.toLowerCase())}</strong> (${data.total(topDriver)}).`);
  if (!lines.length) return '<p class="empty card">As you note where God shows up and log times of repentance, your year fills in here.</p>';
  return `<section class="card tl-insights" aria-label="What stands out"><p>${lines.join('</p><p>')}</p>
    ${events.length ? '' : '<p class="muted small">Add seasons and events below to see whether these line up with what was going on.</p>'}</section>`;
}

function rangeText(e) {
  const f = (k) => parseKey(k).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  if (e.ongoing && !e.kind) return `since ${f(e.start)}, still going`;
  return e.start === e.end ? f(e.start) : `${f(e.start)} to ${f(e.end)}${e.ongoing ? ' (now)' : ''}`;
}

/** A plane for a trip, a small coloured dot for a season. */
function mark(e) {
  if (e.kind) return '✈ ';
  return e.season ? `<span class="season-dot season-${e.season}" aria-hidden="true"></span>` : '';
}
