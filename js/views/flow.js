/**
 * views/flow.js — the shape of a day, shared by Home and the daily screens.
 * A day has three steps: Morning (pray), Today (moments and work) and Evening
 * (look back). Each daily screen shows a small step bar at the top and a
 * "next" link at the bottom, so it's clear where you are and where to go.
 * Also the "season you're in" line shown on Home and Your year.
 */

import { EVENING_PROMPTS, SEASONS } from '../content.js';
import { dayKey, parseKey, pickForDay } from '../dates.js';
import { activeDwell, currentSeasons, getDay, growthFocus } from '../store.js';
import { stepFor } from '../dwell-content.js';
import { esc } from '../dom.js';

export const STEPS = [
  { key: 'morning', route: 'pray', label: 'Morning' },
  { key: 'day', route: 'carry', label: 'Today' },
  { key: 'evening', route: 'reflect', label: 'Evening' },
];

/** What's been done today. */
export function dayStatus(date = dayKey()) {
  const d = getDay(date);
  const counts = { moments: d.moments.length, work: d.work.length, noticed: d.noticed.length };
  return {
    morning: Boolean(d.prayed),
    day: counts.moments + counts.work + counts.noticed > 0,
    evening: EVENING_PROMPTS.some((p) => d.reflection[p.key].trim()),
    counts,
  };
}

/**
 * The step to suggest now: the time of day decides, but a morning not yet
 * prayed is still offered until early afternoon. Null when all three are done.
 */
export function nextStep(status = dayStatus(), hour = new Date().getHours()) {
  if (status.morning && status.day && status.evening) return null;
  if (hour >= 18) return status.evening ? (status.day ? null : 'day') : 'evening';
  if (!status.morning && hour < 14) return 'morning';
  return 'day';
}

/** The Morning · Today · Evening bar at the top of the daily screens. */
export function flowBar(current) {
  const st = dayStatus();
  return `
    <nav class="flow-bar" aria-label="Your day">
      <a href="#home" class="flow-home" aria-label="Home">⌂</a>
      <ol>
        ${STEPS.map((s, i) => `
          <li><a href="#${s.route}" class="${st[s.key] ? 'done' : ''}"${s.key === current ? ' aria-current="step"' : ''}>
            <span class="flow-num" aria-hidden="true">${st[s.key] ? '✓' : i + 1}</span>
            <span>${s.label}</span>${st[s.key] ? '<span class="visually-hidden"> (done)</span>' : ''}</a></li>`).join('')}
      </ol>
    </nav>`;
}

/** Moments | Work: the two halves of the Today step. */
export function daySwitch(current) {
  return `
    <nav class="day-switch" aria-label="Today">
      <a href="#carry"${current === 'carry' ? ' aria-current="page"' : ''}>Moments</a>
      <a href="#work"${current === 'work' ? ' aria-current="page"' : ''}>Work</a>
    </nav>`;
}

const NEXT = {
  morning: { href: '#carry', label: 'Carry it into the day', sub: 'Note the moments that matter as they happen.' },
  day: { href: '#reflect', label: 'When the day is done: Evening', sub: 'Three questions to look back with kindness.' },
  evening: { href: '#home', label: 'Rest well', sub: 'See your day, your week and your year on Home.' },
};

/** The "what's next" link at the foot of a daily screen. */
export function nextCard(step) {
  const n = NEXT[step];
  return `
    <a class="card next-card" href="${n.href}">
      <span class="next-eyebrow">Next</span>
      <strong>${esc(n.label)} →</strong>
      <span class="muted small">${esc(n.sub)}</span>
    </a>`;
}

/**
 * The seasons you're in (grief, growth...). One season: a quiet line with its
 * verse. Two or more at once: one compact card, a line for each, and one of
 * their verses, a different one each day, so together they don't take over.
 */
export function seasonRibbon() {
  const list = currentSeasons();
  if (!list.length) return '';
  const short = (k) => parseKey(k).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const line = (e) => `<a href="#timeline"><span class="season-dot season-${e.season}" aria-hidden="true"></span>
    <span><strong>${esc(SEASONS[e.season].label)}</strong> · ${esc(e.name)}
    <span class="muted">${e.ongoing ? 'since' : 'from'} ${esc(short(e.start))}</span></span></a>`;
  const verse = (s) => `<p class="season-verse">“${esc(s.text)}” <span>${esc(s.verse)}</span></p>`;
  if (list.length === 1) {
    const e = list[0];
    return `<ul class="season-ribbon" aria-label="The season you’re in">
      <li class="season-${e.season}">${line(e)}${verse(SEASONS[e.season])}</li></ul>`;
  }
  const kinds = [...new Set(list.map((e) => e.season))];
  const today = pickForDay(kinds, dayKey());
  return `<section class="season-ribbon seasons-many season-${today}" aria-label="The seasons you’re in">
    <p class="seasons-head">Seasons you’re in, together</p>
    <ul>${list.map((e) => `<li>${line(e)}</li>`).join('')}</ul>
    ${verse(SEASONS[today])}</section>`;
}

/** The verse you're staying with and today's step, or an invitation to choose one. */
export function dwellCard() {
  const d = activeDwell();
  if (!d) {
    return `<a class="card dwell-card dwell-invite" href="#dwell">
      <span class="next-eyebrow">Go deeper</span>
      <strong>Stay with a verse for a week →</strong>
      <span class="muted small">One verse, a different way into it each day, chosen from what you’ve been writing.</span></a>`;
  }
  let at = d.length - 1;
  for (let i = 0; i < d.length; i += 1) if (!d.notes[i]?.trim()) { at = i; break; }
  const text = d.text.length > 140 ? `${d.text.slice(0, 137).trimEnd()}…` : d.text;
  return `<a class="card dwell-card" href="#dwell">
    <span class="next-eyebrow">Staying with ${esc(d.ref)} · day ${at + 1} of ${d.length}</span>
    <span class="dwell-card-text">“${esc(text)}”</span>
    <strong>Today: ${esc(stepFor(d.length, at).title)} →</strong></a>`;
}

/** What you chose to keep growing in this season (from a verse you stayed with). */
export function growthRibbon() {
  const list = growthFocus();
  if (!list.length) return '';
  return `<a class="growth-ribbon" href="#dwell" aria-label="Growing in, this season">
    <span class="seasons-head">Growing in</span>
    ${list.map((d) => `<span class="growth-line">${esc(d.learning.length > 140 ? `${d.learning.slice(0, 137).trimEnd()}…` : d.learning)}
      <span class="muted small">${esc(d.ref)}</span></span>`).join('')}</a>`;
}

/**
 * Ask the next screen to focus or click something once it's drawn, e.g.
 * go('#carry', { focus: '#moment-text' }). app.js carries it out.
 */
export function go(hash, { focus = '', click = '' } = {}) {
  sessionStorage.setItem('safe-and-seen:go', JSON.stringify({ focus, click }));
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}
