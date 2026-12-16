/**
 * views/morning.js — Morning (Pray)
 * The day's prayer (they take turns), a "Prayed it" button with a gentle rhythm count,
 * today's question, and the prayers you're carrying (mark them answered).
 */

import { QUESTIONS } from '../content.js';
import { dayKey, formatDay, pickForDay, relativeDay } from '../dates.js';
import {
  addPrayer, answerPrayer, listPrayers, listRepents, prayerForDay, prayerRhythm, realDays, removePrayer, setPrayed,
} from '../store.js';
import { handoff as repentHandoff } from './repair.js';
import { dwellCard, flowBar, nextCard } from './flow.js';
import { morningVerse } from '../threads.js';
import { renderWriter } from './writer.js';
import { esc, $, flash, toast } from '../dom.js';

export const title = 'Morning';

export function render(root) {
  const today = dayKey();
  const question = pickForDay(QUESTIONS, today);
  const prayer = prayerForDay(today);

  root.innerHTML = `
    ${flowBar('morning')}
    <header class="screen-head">
      <p class="eyebrow">${esc(formatDay(today))}</p>
      <h1 class="screen-title" tabindex="-1">Morning</h1>
    </header>

    <figure class="prayer">
      <blockquote class="prayer-text">
        ${prayer.stanzas.map((line) => `<p>${esc(line)}</p>`).join('')}
      </blockquote>
      <figcaption class="prayer-source">${esc(prayer.source || prayer.name)}</figcaption>
    </figure>

    <div class="pray-action" id="pray-action"></div>
    <p class="prayers-link"><a href="#prayers">Add or change morning prayers →</a></p>

    ${verseCard(today)}

    ${dwellCard()}

    ${repairNudge(today)}

    <div id="morning-writer"></div>

    <section class="card" aria-labelledby="question-label">
      <h2 class="card-label" id="question-label">Today’s question</h2>
      <p class="question">${esc(question)}</p>
      <p class="card-foot"><a href="#carry">Carry it into the day →</a></p>
    </section>

    <section class="card prayers" aria-labelledby="prayers-label">
      <h2 class="card-label" id="prayers-label">Praying for</h2>
      <form class="inline-form" id="prayer-form" novalidate>
        <label for="prayer-text" class="visually-hidden">Something to pray for</label>
        <input id="prayer-text" type="text" maxlength="200" autocomplete="off"
               placeholder="Add a prayer request" aria-describedby="prayer-error">
        <button type="submit" class="btn btn-quiet">Add</button>
      </form>
      <p class="field-error" id="prayer-error" aria-live="polite"></p>
      <ul class="prayer-list" id="prayer-list"></ul>
      <p class="status" id="prayer-status" role="status"></p>
      <p class="card-foot"><a href="#journey">See how God is answering this year →</a></p>
    </section>
    ${nextCard('morning')}
  `;

  $('[data-repair-nudge]', root)?.addEventListener('click', (e) =>
    repentHandoff({ focus: e.currentTarget.dataset.repairNudge }));
  renderAction($('#pray-action', root), today);
  renderWriter($('#morning-writer', root));
  renderPrayers(root);
  wirePrayerForm(root);
}

/* ---------- one gentle nudge about something still open ---------- */

function repairNudge(today) {
  const open = listRepents().filter((r) => r.status === 'open').reverse(); // oldest first
  if (!open.length) return '';
  const r = pickForDay(open, today); // a different one each day if there are several
  const snippet = r.text.length > 140 ? `${r.text.slice(0, 137).trimEnd()}…` : r.text;
  return `
    <section class="card nudge" aria-labelledby="nudge-label">
      <h2 class="card-label" id="nudge-label">Making it right</h2>
      <p class="muted small">${esc(relativeDay(r.date))}${r.who ? ` · ${esc(r.who)}` : ''}</p>
      <p><q>${esc(snippet)}</q></p>
      <p>Is there a step to make this right today?</p>
      <p class="card-foot"><a href="#repair" data-repair-nudge="${esc(r.id)}">Make it right →</a></p>
    </section>`;
}

/* ---------- verse for today ---------- */

/** A verse that follows where God has been moving lately. */
function verseCard(today) {
  const { open, answered } = listPrayers();
  const v = morningVerse(realDays(), [...open, ...answered], today);
  let why;
  if (v.thread) {
    const snippet = v.entry.text.length > 140 ? `${v.entry.text.slice(0, 137).trimEnd()}…` : v.entry.text;
    why = `
      <p class="verse-why">God has been moving in <strong>${esc(v.thread.label)}</strong>.
        ${esc(relativeDay(v.entry.date))}, ${v.entry.kind === 'answered' ? 'God answered' : 'you noted'}:
        <q>${esc(snippet)}</q></p>
      <p class="verse-why muted">${esc(v.thread.question)}</p>
      <p class="card-foot"><a href="#journey">See the threads in your year →</a></p>`;
  } else {
    why = `<p class="verse-why muted">God is already at work. As you note where he shows up and how he answers
      prayer, this verse will follow where he’s moving.</p>`;
  }
  return `
    <section class="card" aria-labelledby="mverse-label">
      <h2 class="card-label" id="mverse-label">Verse for today</h2>
      <figure class="verse">
        <blockquote><p>${esc(v.text)}</p></blockquote>
        <figcaption>${esc(v.ref)} <span class="muted">(NIV)</span></figcaption>
      </figure>
      ${why}
    </section>`;
}

/* ---------- prayer requests ---------- */

function renderPrayers(root, focusId = null) {
  const list = $('#prayer-list', root);
  const { open, answered } = listPrayers();
  if (!open.length && !answered.length) {
    list.innerHTML = '<li class="empty">Add what’s on your heart. When God answers, mark it here.</li>';
    return;
  }
  list.innerHTML = open.map((p) => `
    <li class="prayer-item" data-id="${esc(p.id)}">
      <p class="prayer-request">${esc(p.text)}</p>
      <p class="muted small">Praying since ${esc(sinceText(p.at))}</p>
      <div class="button-row">
        <button type="button" class="btn btn-quiet" data-answer="${esc(p.id)}"
                aria-label="Mark answered: ${esc(p.text)}">Answered</button>
        <button type="button" class="link-button" data-remove-prayer="${esc(p.id)}"
                aria-label="Remove prayer: ${esc(p.text)}">Remove</button>
      </div>
    </li>`).join('') + (answered.length ? `
    <li class="prayer-answered-note muted small">
      ${answered.length} answered prayer${answered.length === 1 ? '' : 's'} so far.
      <a href="#journey">See them</a>
    </li>` : '');

  list.querySelectorAll('[data-answer]').forEach((btn) =>
    btn.addEventListener('click', () => openAnswer(root, btn.closest('.prayer-item'), btn.dataset.answer)));
  list.querySelectorAll('[data-remove-prayer]').forEach((btn) =>
    btn.addEventListener('click', () => {
      removePrayer(btn.dataset.removePrayer);
      renderPrayers(root);
      flash($('#prayer-status', root), 'Prayer removed.');
      $('#prayer-text', root).focus();
    }));
  if (focusId) $(`[data-answer="${CSS.escape(focusId)}"]`, root)?.focus();
}

/** Ask "How did God answer?" in place, then save. */
function openAnswer(root, item, id) {
  const row = item.querySelector('.button-row');
  row.outerHTML = `
    <div class="answer-box">
      <label for="answer-${esc(id)}">How did God answer? <span class="muted">(optional)</span></label>
      <textarea id="answer-${esc(id)}" rows="2" maxlength="1000"></textarea>
      <div class="button-row">
        <button type="button" class="btn btn-primary" data-save-answer>Save answer</button>
        <button type="button" class="btn btn-quiet" data-cancel-answer>Cancel</button>
      </div>
    </div>`;
  const text = item.querySelector('textarea');
  text.focus();
  item.querySelector('[data-save-answer]').addEventListener('click', () => {
    answerPrayer(id, true, text.value);
    renderPrayers(root);
    flash($('#prayer-status', root), 'Answered. Thank you, God.', 5000);
    $('#prayer-text', root).focus();
  });
  item.querySelector('[data-cancel-answer]').addEventListener('click', () => renderPrayers(root, id));
}

function wirePrayerForm(root) {
  const form = $('#prayer-form', root);
  const input = $('#prayer-text', root);
  const error = $('#prayer-error', root);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input.value.trim()) {
      error.textContent = 'Write what you’re praying for.';
      input.focus();
      return;
    }
    addPrayer(input.value);
    input.value = '';
    error.textContent = '';
    renderPrayers(root);
    flash($('#prayer-status', root), 'Added. You’re not carrying it alone.');
    toast('Prayer added');
  });
}

/** "today", "yesterday" or "4 December". */
function sinceText(iso) {
  const key = dayKey(new Date(iso));
  if (key === dayKey()) return 'today';
  return formatDay(key).replace(/^[A-Za-z]+, /, '');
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
    if (total > 1) return `You’ve prayed on ${mornings(total)}. Go gently.`;
    return 'Go gently into the day.';
  }
  if (total === 0) return 'Whenever you’re ready.';
  if (streak >= 2) return `${mornings(streak)} in a row so far.`;
  return `You’ve prayed on ${mornings(total)}. Today is new.`;
}
