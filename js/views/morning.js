/**
 * views/morning.js — Morning (Pray)
 * The full prayer, a "Prayed it" button with a gentle rhythm count,
 * and today's question.
 */

import { PRAYER, QUESTIONS } from '../content.js';
import { dayKey, formatDay, pickForDay } from '../dates.js';
import { prayerRhythm, setPrayed } from '../store.js';
import { esc, $ } from '../dom.js';

export const title = 'Morning';

export function render(root) {
  const today = dayKey();
  const question = pickForDay(QUESTIONS, today);

  root.innerHTML = `
    <header class="screen-head">
      <p class="eyebrow">${esc(formatDay(today))}</p>
      <h1 class="screen-title" tabindex="-1">Morning</h1>
    </header>

    <figure class="prayer">
      <blockquote class="prayer-text">
        ${PRAYER.stanzas.map((line) => `<p>${esc(line)}</p>`).join('')}
      </blockquote>
      <figcaption class="prayer-source">${esc(PRAYER.source)}</figcaption>
    </figure>

    <div class="pray-action" id="pray-action"></div>

    <section class="card" aria-labelledby="question-label">
      <h2 class="card-label" id="question-label">Today’s question</h2>
      <p class="question">${esc(question)}</p>
      <p class="card-foot"><a href="#carry">Carry it into the day →</a></p>
    </section>
  `;

  renderAction($('#pray-action', root), today);
}

/** The button and the quiet line underneath it. */
function renderAction(box, today) {
  const { prayedToday, streak, total } = prayerRhythm(today);

  box.innerHTML = prayedToday
    ? `<p class="prayed-done"><span aria-hidden="true">✓</span> Prayed today</p>
       <p class="rhythm" role="status">${esc(rhythmLine(streak, total, true))}</p>
       <button type="button" class="link-button" data-act="undo">Undo</button>`
    : `<button type="button" class="btn btn-primary btn-wide" data-act="pray">Prayed it</button>
       <p class="rhythm" role="status">${esc(rhythmLine(streak, total, false))}</p>`;

  box.querySelector('[data-act]').addEventListener('click', (e) => {
    const praying = e.currentTarget.dataset.act === 'pray';
    setPrayed(today, praying);
    renderAction(box, today);
    // Keep keyboard / screen reader focus on the action area.
    box.querySelector('[data-act]')?.focus();
  });
}

/**
 * Words for the rhythm. Never mentions a "broken" streak or a missed day:
 * any gap is simply met with "today is new".
 */
function rhythmLine(streak, total, prayedToday) {
  const mornings = (n) => `${n} morning${n === 1 ? '' : 's'}`;
  if (prayedToday) {
    if (streak >= 2) return `${mornings(streak)} in a row. Go gently.`;
    if (total > 1) return `You’ve prayed this on ${mornings(total)}. Go gently.`;
    return 'Go gently into the day.';
  }
  if (total === 0) return 'Whenever you’re ready.';
  if (streak >= 2) return `${mornings(streak)} in a row so far.`;
  return `You’ve prayed this on ${mornings(total)}. Today is new.`;
}
