/**
 * views/dwell.js — Stay with a verse (#dwell)
 * Choose one verse (suggested from the themes in what you write, or your
 * season) and stay with it for several days. Each day has its own way in:
 * read it slowly, hear it where it was first said, word by word, what it
 * shows about God, where it meets your life, pray it back, carry it. At the
 * end, write what you learned, and if you like, hold it as a growth focus
 * for the season (shown on Home).
 */

import { SEASONS } from '../content.js';
import { addDays, dayKey, formatDay, parseKey, relativeDay } from '../dates.js';
import {
  activeDwell, currentSeasons, finishDwell, growthFocus, listDwell, listPrayers, realDays, removeDwell,
  resumeDwell, setDwellNote, startDwell, updateDwell,
} from '../store.js';
import { BOOKS, PLANS, bookOf, chapterLink, stepFor } from '../dwell-content.js';
import { THREADS, collectEntries, findThreads, kindLabel, libraryVerses } from '../threads.js';
import { findWords } from '../verses.js';
import { esc, $, flash, toast } from '../dom.js';

export const title = 'Stay with a verse';
export const tab = 'pray';

let viewing = null;    // { id, step } of a past step you tapped to look back at
let choosing = false;  // showing the chooser while a verse is in progress
let firstLetters = false;
let length = 7;

export function render(root) {
  const d = choosing ? null : activeDwell();
  root.innerHTML = `
    <header class="screen-head">
      <p class="eyebrow"><a href="#pray">← Morning</a></p>
      <h1 class="screen-title" tabindex="-1">Stay with a verse</h1>
      <p class="lede">One verse, several days. Read it slowly, hear it where it was first said, and let God speak
        through it into your life.</p>
    </header>
    ${d ? stay(d) : chooser()}
    ${focusCard()}
    ${history()}
  `;
  wire(root);
}

/* ---------- staying with one verse ---------- */

/** Which day you're on: the first one without notes (or the last). */
function currentStep(d) {
  for (let i = 0; i < d.length; i += 1) if (!d.notes[i]?.trim()) return i;
  return d.length - 1;
}

function stay(d) {
  const cur = currentStep(d);
  const at = viewing?.id === d.id ? viewing.step : cur;
  const step = stepFor(d.length, at);
  const lastOfPlan = at === d.length - 1;
  const dayNo = Math.round((parseKey(dayKey()) - parseKey(d.start)) / 864e5) + 1;
  return `
    <section class="card dwell-verse" aria-labelledby="dv-ref">
      ${d.why ? `<p class="muted small dwell-why">${esc(d.why)}</p>` : ''}
      <figure class="verse">
        <blockquote><p id="dv-text">${esc(firstLetters ? initials(d.text) : d.text)}</p></blockquote>
        <figcaption id="dv-ref">${esc(d.ref)} <span class="muted">(NIV)</span></figcaption>
      </figure>
      <div class="dwell-tools">
        <button type="button" class="btn btn-quiet btn-small" id="dv-letters" aria-pressed="${firstLetters}">
          ${firstLetters ? 'Show the words' : 'First letters only'}</button>
        <a class="btn btn-quiet btn-small" href="${esc(chapterLink(d.ref))}" target="_blank" rel="noopener">Read the chapter ↗</a>
      </div>
      <p class="muted small">Since ${esc(formatDay(d.start))} · day ${Math.max(1, dayNo)} with this verse</p>
    </section>

    <ol class="dwell-days" aria-label="Your days with this verse">
      ${Array.from({ length: d.length }, (_, i) => {
        const s = stepFor(d.length, i);
        const done = Boolean(d.notes[i]?.trim());
        return `<li><button type="button" data-step="${i}" class="${done ? 'done' : ''}${i === at ? ' here' : ''}"
          aria-label="Day ${i + 1}: ${esc(s.title)}${done ? ', done' : ''}"${i > cur ? ' disabled' : ''}
          ${i === at ? 'aria-current="step"' : ''}>${done ? '✓' : i + 1}</button></li>`;
      }).join('')}
    </ol>

    <section class="card dwell-step" aria-labelledby="ds-title">
      <p class="next-eyebrow">Day ${at + 1} of ${d.length}</p>
      <h2 class="dwell-title" id="ds-title" tabindex="-1">${esc(step.title)}</h2>
      <p>${esc(step.lead)}</p>
      ${step.context ? contextBox(d.ref) : ''}
      ${step.journal ? journalBox(d) : ''}
      <ul class="dwell-prompts">${step.prompts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      ${lastOfPlan ? finishForm(d, at) : noteForm(d, at, cur)}
    </section>

    <p class="dwell-actions">
      <button type="button" class="link-button" id="dv-aside">Set this verse aside for now</button>
      <button type="button" class="link-button" id="dv-other">Choose a different verse</button>
    </p>`;
}

function noteForm(d, at, cur) {
  const next = at + 1 < d.length ? stepFor(d.length, at + 1) : null;
  return `
    <form id="dv-form" class="dwell-form" novalidate>
      <label for="dv-note" class="visually-hidden">What you noticed</label>
      <textarea id="dv-note" rows="6" placeholder="Write what you notice…">${esc(d.notes[at] || '')}</textarea>
      <button type="submit" class="btn btn-primary">Save today’s</button>
      <p class="status" id="dv-status" role="status"></p>
      ${next && at === cur ? `<p class="muted small">Next time: <strong>${esc(next.title)}</strong>. Best tomorrow,
        so the verse has a day to work on you.</p>` : ''}
    </form>`;
}

function finishForm(d, at) {
  return `
    <form id="dv-finish" class="dwell-form" novalidate>
      <label for="dv-learn" class="field-label">What I learned</label>
      <textarea id="dv-learn" rows="6" placeholder="In a few lines: what God showed you, and what you’ll carry">${esc(d.notes[at] || d.learning || '')}</textarea>
      <label class="check-row"><input type="checkbox" id="dv-focus"${d.focus ? ' checked' : ''}>
        <span>Hold this as a growth focus for this season <span class="muted small">(it stays on Home until you let it go)</span></span></label>
      <div class="button-row">
        <button type="submit" class="btn btn-primary">Finish and keep it</button>
        <button type="button" class="btn btn-quiet" id="dv-more">Stay another day</button>
      </div>
      <p class="field-error" id="dv-error" aria-live="polite"></p>
    </form>`;
}

/** Background on the book, for "hear it where it was first said". */
function contextBox(ref) {
  const b = BOOKS[bookOf(ref)];
  return `
    <div class="dwell-context">
      ${b ? `<dl>
        <dt>Written by</dt><dd>${esc(b.who)}</dd>
        <dt>First for</dt><dd>${esc(b.to)}</dd>
        <dt>What’s going on</dt><dd>${esc(b.why)}</dd>
      </dl>` : `<p class="muted small">Look at the start of the book for who wrote it and who it was for.</p>`}
      <p><a href="${esc(chapterLink(ref))}" target="_blank" rel="noopener">Read the whole chapter ↗</a>
        <span class="muted small">Read the verses before and after. Who is speaking, and to whom?</span></p>
    </div>`;
}

/** Things you wrote that come close to this verse: the areas it belongs to, or that share its words. */
function journalBox(d) {
  const keys = new Set(THREADS.filter((t) => t.verses.includes(d.ref) || findWords(t.words, d.text).length).map((t) => t.key));
  const { open, answered } = listPrayers();
  const start = addDays(dayKey(), -90);
  const entries = collectEntries(realDays(), [...open, ...answered], start, dayKey());
  const hits = findThreads(entries, 1).filter((t) => keys.has(t.key)).flatMap((t) => t.entries);
  const seen = new Set();
  const list = hits.filter((e) => !seen.has(e.id) && seen.add(e.id))
    .sort((a, b) => String(b.at || b.date).localeCompare(String(a.at || a.date))).slice(0, 3);
  if (!list.length) return '<p class="muted small">Nothing you’ve written lately matches closely. Think back over your week.</p>';
  return `
    <ul class="thread-entries dwell-journal">
      ${list.map((e) => `<li><span class="muted small">${esc(relativeDay(e.date))} · ${esc(kindLabel(e.kind))}</span>
        <p>${esc(e.text.length > 220 ? `${e.text.slice(0, 217).trimEnd()}…` : e.text)}</p></li>`).join('')}
    </ul>`;
}

/** "The Lord is close" -> "T L i c": a memory aid. */
function initials(text) {
  return text.replace(/[A-Za-z’'][A-Za-z’'-]*/g, (w) => w[0]);
}

/* ---------- choosing a verse ---------- */

function suggestions() {
  const used = new Set(listDwell().map((d) => d.ref));
  const out = [];
  for (const e of currentSeasons()) {
    const s = SEASONS[e.season];
    if (!out.some((o) => o.ref === s.verse)) out.push({ ref: s.verse, text: s.text, why: `For your season: ${s.label.toLowerCase()} (${e.name})` });
  }
  const { open, answered } = listPrayers();
  const entries = collectEntries(realDays(), [...open, ...answered], addDays(dayKey(), -60), dayKey());
  for (const t of findThreads(entries, 2).slice(0, 4)) {
    const lib = new Map(libraryVerses().map((v) => [v.ref, v.text]));
    const ref = t.verses.find((r) => !used.has(r) && !out.some((o) => o.ref === r) && lib.get(r));
    if (ref) out.push({ ref, text: lib.get(ref), why: `You’ve been writing about ${t.label.toLowerCase()} (${t.entries.length} times lately)` });
  }
  return out.slice(0, 5);
}

function chooser() {
  const sug = suggestions();
  return `
    <section class="card" aria-labelledby="len-label">
      <h2 class="card-label" id="len-label">How long will you stay?</h2>
      <div class="chips" role="radiogroup" aria-labelledby="len-label">
        ${Object.keys(PLANS).map((n) => `<label class="chip"><input type="radio" name="dv-len" value="${n}"${Number(n) === length ? ' checked' : ''}>
          <span>${n} days</span></label>`).join('')}
      </div>
      <p class="muted small">A week works best. Each day has a different way into the same words.</p>
    </section>

    <section aria-labelledby="sug-label">
      <h2 class="section-label" id="sug-label">Suggested for you</h2>
      ${sug.length ? sug.map((v, i) => `
        <article class="card dwell-sug">
          <p class="muted small">${esc(v.why)}</p>
          <figure class="verse"><blockquote><p>${esc(v.text)}</p></blockquote><figcaption>${esc(v.ref)}</figcaption></figure>
          <button type="button" class="btn btn-primary" data-sug="${i}">Stay with this verse</button>
        </article>`).join('') : '<p class="empty card">As you write, verses that speak to your themes appear here.</p>'}
    </section>

    <section class="card" aria-labelledby="find-label">
      <h2 class="card-label" id="find-label">Find a verse</h2>
      <label for="dv-find" class="visually-hidden">Search verses</label>
      <input id="dv-find" type="search" autocomplete="off" placeholder="A word, e.g. peace, work, fear, or a book">
      <ul class="dwell-found" id="dv-found"></ul>
      <details class="dwell-own">
        <summary>Or bring your own verse</summary>
        <form id="dv-own" novalidate>
          <div class="field"><label for="dv-own-ref">Reference</label>
            <input id="dv-own-ref" type="text" maxlength="60" placeholder="e.g. Psalm 23:4"></div>
          <div class="field"><label for="dv-own-text">The words</label>
            <textarea id="dv-own-text" rows="4" placeholder="Paste or type the verse"></textarea></div>
          <p class="field-error" id="dv-own-error" aria-live="polite"></p>
          <button type="submit" class="btn btn-primary">Stay with this verse</button>
        </form>
      </details>
    </section>
    ${activeDwell() ? '<p><button type="button" class="link-button" id="dv-back">← Back to the verse I’m staying with</button></p>' : ''}`;
}

/* ---------- growth focus and past verses ---------- */

function focusCard() {
  const list = growthFocus();
  if (!list.length) return '';
  return `
    <section class="card" aria-labelledby="focus-label">
      <h2 class="card-label" id="focus-label">Growing in, this season</h2>
      <ul class="focus-list">${list.map((d) => `
        <li><p>${esc(d.learning)}</p><p class="muted small">${esc(d.ref)}
          · <button type="button" class="link-button" data-unfocus="${esc(d.id)}">Let it go</button></p></li>`).join('')}</ul>
    </section>`;
}

function history() {
  const past = listDwell().filter((d) => d.status !== 'active').reverse();
  if (!past.length) return '';
  return `
    <section aria-labelledby="past-label">
      <h2 class="section-label" id="past-label">Verses you’ve stayed with</h2>
      ${past.map((d) => `
        <details class="card dwell-past">
          <summary><strong>${esc(d.ref)}</strong> <span class="muted small">${esc(formatDay(d.start))}${d.status === 'aside' ? ' · set aside' : ''}</span>
            ${d.learning ? `<span class="dwell-learn">${esc(d.learning)}</span>` : ''}</summary>
          <p class="verse-text">${esc(d.text)}</p>
          ${Object.entries(d.notes).sort((a, b) => a[0] - b[0]).map(([i, n]) => `
            <p class="muted small">Day ${Number(i) + 1}: ${esc(stepFor(d.length, Number(i)).title)}</p><p class="dwell-note">${esc(n)}</p>`).join('')}
          <p class="dwell-actions">
            ${d.status === 'aside' ? `<button type="button" class="link-button" data-resume="${esc(d.id)}">Pick it back up</button>` : ''}
            ${d.status === 'done' && d.learning && !d.focus ? `<button type="button" class="link-button" data-refocus="${esc(d.id)}">Hold as a growth focus</button>` : ''}
            <button type="button" class="link-button" data-remove-dwell="${esc(d.id)}">Remove</button></p>
        </details>`).join('')}
    </section>`;
}

/* ---------- wiring ---------- */

function wire(root) {
  const d = choosing ? null : activeDwell();
  const again = () => { render(root); };
  root.querySelectorAll('input[name="dv-len"]').forEach((r) => r.addEventListener('change', () => { length = Number(r.value); }));

  // Suggestions, search and your own verse
  const sug = d ? [] : suggestions();
  const begin = (v) => {
    startDwell({ ref: v.ref, text: v.text, why: v.why || '', length });
    choosing = false;
    viewing = null;
    toast(`Staying with ${v.ref}`);
    again();
    window.scrollTo(0, 0);
    $('#ds-title', root)?.focus({ preventScroll: true });
  };
  root.querySelectorAll('[data-sug]').forEach((b) => b.addEventListener('click', () => begin(sug[Number(b.dataset.sug)])));
  const find = $('#dv-find', root);
  if (find) {
    const lib = libraryVerses();
    let found = [];
    find.addEventListener('input', () => {
      const q = find.value.trim().toLowerCase();
      found = q.length < 2 ? [] : lib.filter((v) => v.ref.toLowerCase().includes(q) || v.text.toLowerCase().includes(q)).slice(0, 8);
      $('#dv-found', root).innerHTML = found.map((v, i) => `
        <li><button type="button" class="dwell-pick" data-found="${i}"><strong>${esc(v.ref)}</strong>
          <span>${esc(v.text)}</span></button></li>`).join('') || (q.length >= 2 ? '<li class="muted small">No verse in the app has that word. Bring your own below.</li>' : '');
      $('#dv-found', root).querySelectorAll('[data-found]').forEach((b) => b.addEventListener('click', () => begin(found[Number(b.dataset.found)])));
    });
  }
  $('#dv-own', root)?.addEventListener('submit', (e) => {
    e.preventDefault();
    const ref = $('#dv-own-ref', root).value.trim();
    const text = $('#dv-own-text', root).value.trim();
    if (!ref || !text) { $('#dv-own-error', root).textContent = 'Add the reference and the words.'; return; }
    begin({ ref, text, why: '' });
  });
  $('#dv-back', root)?.addEventListener('click', () => { choosing = false; again(); });

  // Staying
  if (d) {
    $('#dv-letters', root).addEventListener('click', () => { firstLetters = !firstLetters; again(); $('#dv-letters', root).focus(); });
    root.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      viewing = { id: d.id, step: Number(b.dataset.step) };
      again();
      $('#ds-title', root).focus();
    }));
    $('#dv-form', root)?.addEventListener('submit', (e) => {
      e.preventDefault();
      const at = viewing?.id === d.id ? viewing.step : currentStep(d);
      const text = $('#dv-note', root).value.trim();
      if (!text) { $('#dv-note', root).focus(); return; }
      const wasCurrent = at === currentStep(d);
      setDwellNote(d.id, at, text);
      viewing = wasCurrent ? { id: d.id, step: at } : null; // stay on what you just wrote
      again();
      flash($('#dv-status', root), wasCurrent ? 'Saved. Come back tomorrow for the next day.' : 'Saved.');
      toast('Saved');
    });
    $('#dv-finish', root)?.addEventListener('submit', (e) => {
      e.preventDefault();
      const learning = $('#dv-learn', root).value.trim();
      if (!learning) { $('#dv-error', root).textContent = 'Write a line or two of what you learned.'; $('#dv-learn', root).focus(); return; }
      const focus = $('#dv-focus', root).checked;
      setDwellNote(d.id, d.length - 1, learning);
      finishDwell(d.id, { learning, focus });
      viewing = null;
      firstLetters = false;
      toast(focus ? 'Kept, and held as a growth focus' : 'Kept with your verses');
      again();
      window.scrollTo(0, 0);
    });
    $('#dv-more', root)?.addEventListener('click', () => {
      // Keep the draft of what you learned; it comes back on the new last day.
      updateDwell(d.id, { length: d.length + 1, learning: $('#dv-learn', root).value.trim() });
      viewing = null;
      again();
      $('#ds-title', root).focus();
    });
    $('#dv-aside', root).addEventListener('click', () => {
      updateDwell(d.id, { status: 'aside' });
      toast('Set aside. Pick it back up any time.');
      again();
    });
    $('#dv-other', root).addEventListener('click', () => { choosing = true; again(); $('#len-label', root)?.scrollIntoView(); });
  }

  // Growth focus and past verses
  root.querySelectorAll('[data-unfocus]').forEach((b) => b.addEventListener('click', () => {
    updateDwell(b.dataset.unfocus, { focus: false });
    toast('Let go. It stays with your verses.');
    again();
  }));
  root.querySelectorAll('[data-refocus]').forEach((b) => b.addEventListener('click', () => {
    updateDwell(b.dataset.refocus, { focus: true });
    toast('Held as a growth focus');
    again();
  }));
  root.querySelectorAll('[data-resume]').forEach((b) => b.addEventListener('click', () => {
    resumeDwell(b.dataset.resume);
    choosing = false;
    viewing = null;
    again();
    window.scrollTo(0, 0);
  }));
  root.querySelectorAll('[data-remove-dwell]').forEach((b) => b.addEventListener('click', () => {
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Tap again to remove'; return; }
    removeDwell(b.dataset.removeDwell);
    again();
  }));
}
