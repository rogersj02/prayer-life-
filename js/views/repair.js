/**
 * views/repair.js — Repentance & repair (#repair)
 * Times I went my own way instead of God's, what it led to, and how I made
 * it right later. Not a scorecard: a record of grace.
 * Opened from Evening, Today, Morning and Your year.
 */

import { DRIVERS, OTHER_PERSON, REPAIR_ACTIONS, REPAIR_STATUS, REPENT_VERSES } from '../content.js';
import { dayKey, formatDay, parseKey, relativeDay } from '../dates.js';
import {
  addRepent, allPeople, listRepents, removeEntry, removeMoment, removeNoticed, removeRepent, setRepair,
} from '../store.js';
import { esc, $, flash, toast } from '../dom.js';
import { openEditor } from './edit.js';

export const title = 'Repentance & repair';
export const tab = 'reflect';

/**
 * Other screens can open this one with the form ready: handoff({ open, who, text, focus, from }).
 * `from` ({ type, date, id }) moves a journal entry, note or moment here: it's removed there on save.
 */
const HANDOFF = 'safe-and-seen:repent';
export function handoff(data) {
  sessionStorage.setItem(HANDOFF, JSON.stringify(data));
}
function takeHandoff() {
  const raw = sessionStorage.getItem(HANDOFF);
  sessionStorage.removeItem(HANDOFF);
  try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}

let repairing = null; // id of the entry whose "make it right" form is open
let moving = null;    // { type, date, id } of a journal item being moved here

export function render(root) {
  const ask = takeHandoff();
  if (ask.focus) repairing = ask.focus;
  if (ask.open) moving = ask.from || null;
  const all = listRepents();
  const open = all.filter((r) => r.status === 'open');
  const done = all.filter((r) => r.status !== 'open');
  const verse = REPENT_VERSES.confess;

  root.innerHTML = `
    <header class="screen-head">
      <p class="eyebrow"><a href="#reflect">← Evening</a></p>
      <h1 class="screen-title" tabindex="-1">Repentance &amp; repair</h1>
      <p class="lede">When I went my own way instead of God’s, what it led to, and how I made it right.
        Not a scorecard: a record of grace.</p>
    </header>

    <details class="card when-to">
      <summary>When to come here</summary>
      <p>When you see that you went your own way and something may need making right: you snapped, shut
        someone out, avoided a hard conversation, pushed your own plan, or said something you regret.</p>
      <p>Not sure yet? Write it in your journal first. Any journal entry, note or moment can be moved here later:
        tap it, then <strong>Move to Repentance &amp; repair</strong>.</p>
      <p>It stays <strong>Still open</strong> until you make it right, and Morning will gently remind you.</p>
    </details>

    <figure class="card verse">
      <blockquote><p>${esc(verse.text)}</p></blockquote>
      <figcaption>${esc(verse.ref)} <span class="muted">(NIV)</span></figcaption>
    </figure>

    <p><button type="button" class="btn btn-primary btn-wide" id="repent-new" aria-expanded="false"
      aria-controls="repent-form">+ A time I went my own way</button></p>
    <form class="card repent-form" id="repent-form" hidden novalidate>
      <h2 class="card-label">When I went my own way</h2>
      ${moving ? `<p class="move-note">Moving this from your journal (${esc(formatDay(moving.date))}). It will be taken
        out of the journal when you save, so it’s only kept here.</p>` : ''}
      ${logFields(ask)}
      <div class="button-row">
        <button type="submit" class="btn btn-primary">Save</button>
        <button type="button" class="btn btn-quiet" id="repent-cancel">Cancel</button>
      </div>
    </form>
    <p class="status" id="repent-status" role="status"></p>

    <section aria-labelledby="open-label">
      <h2 class="section-label" id="open-label">Still open${open.length ? ` <span class="area-count">${open.length}</span>` : ''}</h2>
      ${open.length ? `<ul class="repent-list">${open.map(card).join('')}</ul>`
        : '<p class="empty card">Nothing open. When something needs making right, it waits here until it is.</p>'}
    </section>

    <section aria-labelledby="done-label">
      <h2 class="section-label" id="done-label">Made right</h2>
      ${done.length ? `<ul class="repent-list">${done.slice(0, 20).map(card).join('')}</ul>`
        : '<p class="empty card">Each time you make something right, it gathers here as a reminder of grace.</p>'}
      ${done.length > 20 ? `<p class="muted small">and ${done.length - 20} more. Search the Journal to find older ones.</p>` : ''}
    </section>

    ${all.length >= 2 ? patterns(all) : ''}
  `;

  const form = $('#repent-form', root);
  const newBtn = $('#repent-new', root);
  const showForm = (on) => {
    form.hidden = !on;
    newBtn.hidden = on;
    newBtn.setAttribute('aria-expanded', String(on));
  };
  newBtn.addEventListener('click', () => { showForm(true); $('#rp-text', root).focus(); });
  $('#repent-cancel', root).addEventListener('click', () => {
    form.reset();
    if (moving) { moving = null; $('.move-note', root)?.remove(); toast('Nothing moved'); }
    showForm(false);
    newBtn.focus();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('#rp-text', root).value.trim();
    if (!text) {
      $('#rp-error', root).textContent = 'Say briefly what happened.';
      $('#rp-text', root).focus();
      return;
    }
    const data = new FormData(form);
    addRepent(moving ? moving.date : dayKey(), {
      who: data.get('who') || '', text, drivers: data.getAll('driver'), led: data.get('led') || '', prayer: data.get('prayer') || '',
    });
    const moved = moving;
    if (moved) ({ entries: removeEntry, noticed: removeNoticed, moments: removeMoment })[moved.type]?.(moved.date, moved.id);
    moving = null;
    render(root);
    toast(moved ? 'Moved to Repentance & repair' : 'Saved');
    flash($('#repent-status', root), 'It waits under Still open until you make it right.', 5000);
    $('#open-label', root).setAttribute('tabindex', '-1');
    $('#open-label', root).focus();
  });
  if (ask.open) { showForm(true); setTimeout(() => $('#rp-text', root)?.focus(), 0); }

  root.querySelectorAll('[data-repair]').forEach((btn) =>
    btn.addEventListener('click', () => {
      repairing = repairing === btn.dataset.repair ? null : btn.dataset.repair;
      render(root);
      $(`#rf-${CSS.escape(btn.dataset.repair)} textarea`, root)?.focus();
    }));
  root.querySelectorAll('form[data-repair-form]').forEach(wireRepairForm.bind(null, root, all));
  root.querySelectorAll('[data-edit-repent]').forEach((btn) =>
    btn.addEventListener('click', () => openEditor(btn.dataset.editRepent, () => render(root))));
  root.querySelectorAll('[data-remove-repent]').forEach((btn) =>
    btn.addEventListener('click', () => {
      if (!btn.dataset.armed) { btn.dataset.armed = '1'; btn.textContent = 'Tap again to remove'; return; }
      const r = all.find((x) => x.id === btn.dataset.removeRepent);
      removeRepent(r.date, r.id);
      render(root);
      toast('Removed');
    }));

  if (ask.focus) {
    // After the screen has settled (the app focuses the title first), go to the entry's form.
    setTimeout(() => {
      $(`#rp-${CSS.escape(ask.focus)}`, root)?.scrollIntoView({ block: 'start' });
      $(`#rf-${CSS.escape(ask.focus)} textarea`, root)?.focus({ preventScroll: true });
    }, 50);
  }
}

/** The fields for logging a time (also used by Evening). */
function logFields({ who = '', text = '' } = {}) {
  const people = [...allPeople().filter((p) => p !== OTHER_PERSON), 'Myself', 'God', OTHER_PERSON];
  return `
    <fieldset>
      <legend>Who did it affect? <span class="muted">(optional)</span></legend>
      <div class="chips">
        ${people.map((p) => `
          <label class="chip"><input type="radio" name="who" value="${esc(p)}"${p === who ? ' checked' : ''}><span>${esc(p)}</span></label>`).join('')}
      </div>
    </fieldset>
    <div class="field">
      <label for="rp-text">What happened?</label>
      <textarea id="rp-text" name="text" rows="3" maxlength="3000" aria-describedby="rp-error"
        placeholder="What I did or said, or what I held back">${esc(text)}</textarea>
      <p class="field-error" id="rp-error" aria-live="polite"></p>
    </div>
    <fieldset>
      <legend>What was driving me? <span class="muted">(optional, any that fit)</span></legend>
      <div class="chips">
        ${Object.entries(DRIVERS).map(([k, label]) => `
          <label class="chip"><input type="checkbox" name="driver" value="${k}"><span>${esc(label)}</span></label>`).join('')}
      </div>
    </fieldset>
    <div class="field">
      <label for="rp-led">What did it lead to? <span class="muted">(optional)</span></label>
      <textarea id="rp-led" name="led" rows="3" maxlength="3000"
        placeholder="The challenge or hurt that followed"></textarea>
    </div>
    <div class="field">
      <label for="rp-prayer">A word to God <span class="muted">(optional)</span></label>
      <textarea id="rp-prayer" name="prayer" rows="2" maxlength="2000"
        placeholder="${esc(REPENT_VERSES.heart.text)}"></textarea>
    </div>`;
}

function card(r) {
  const drivers = r.drivers.map((k) => DRIVERS[k]).filter(Boolean);
  const days = r.repair?.at ? daysBetween(r.date, dayKey(new Date(r.repair.at))) : null;
  const statusTag = r.status === 'open' ? 'tag-closed' : 'tag-notice';
  return `
    <li class="card repent repent-${r.status}" id="rp-${esc(r.id)}">
      <div class="moment-meta">
        <span class="tag ${statusTag}">${esc(REPAIR_STATUS[r.status])}</span>
        ${r.who ? `<span class="muted small">${esc(r.who)}</span>` : ''}
        <span class="muted small">${esc(relativeDay(r.date))}</span>
      </div>
      <p class="repent-text">${esc(r.text)}</p>
      ${drivers.length ? `<p class="muted small">Driving me: ${esc(drivers.join(', '))}</p>` : ''}
      ${r.led ? `<p class="repent-sub"><span class="lbl">It led to</span>${esc(r.led)}</p>` : ''}
      ${r.prayer ? `<p class="repent-prayer">${esc(r.prayer)}</p>` : ''}
      ${r.repair && r.status !== 'open' ? `
        <div class="repent-repair">
          <p class="lbl">${r.status === 'god' ? 'Left with God' : 'How I made it right'}${days !== null && r.status === 'repaired'
            ? ` <span class="muted small">(${days < 1 ? 'the same day' : `${days} day${days === 1 ? '' : 's'} later`})</span>` : ''}</p>
          ${r.repair.actions.length ? `<p class="small">${esc(r.repair.actions.map((a) => REPAIR_ACTIONS[a]).join(' · '))}</p>` : ''}
          ${r.repair.text ? `<p>${esc(r.repair.text)}</p>` : ''}
          ${r.repair.grace ? `<p class="repent-sub"><span class="lbl">Where I saw grace</span>${esc(r.repair.grace)}</p>` : ''}
          ${r.repair.next ? `<p class="repent-sub"><span class="lbl">Next time</span>${esc(r.repair.next)}</p>` : ''}
        </div>` : ''}
      ${repairing === r.id ? repairForm(r) : `
        <div class="button-row">
          <button type="button" class="btn ${r.status === 'open' ? 'btn-primary' : 'btn-quiet'} btn-small" data-repair="${esc(r.id)}">
            ${r.status === 'open' ? (r.repair ? 'Keep making it right' : 'Make it right') : 'Edit how I made it right'}</button>
          <button type="button" class="btn btn-quiet btn-small" data-edit-repent="${esc(r.id)}">Edit what happened</button>
          <button type="button" class="link-button" data-remove-repent="${esc(r.id)}">Remove</button>
        </div>`}
    </li>`;
}

function repairForm(r) {
  const rep = r.repair || { actions: [], text: '', grace: '', next: '' };
  const v = REPENT_VERSES.repair;
  return `
    <form class="repair-form" id="rf-${esc(r.id)}" data-repair-form="${esc(r.id)}">
      <p class="verse-inline">“${esc(v.text)}” <span class="muted small">${esc(v.ref)} (NIV)</span></p>
      <fieldset>
        <legend>What I did</legend>
        <div class="chips">
          ${Object.entries(REPAIR_ACTIONS).map(([k, label]) => `
            <label class="chip"><input type="checkbox" name="action" value="${k}"${rep.actions.includes(k) ? ' checked' : ''}><span>${esc(label)}</span></label>`).join('')}
        </div>
      </fieldset>
      <div class="field">
        <label for="rf-text-${esc(r.id)}">How I made it right</label>
        <textarea id="rf-text-${esc(r.id)}" name="text" rows="3" maxlength="3000"
          placeholder="What I said or did, and how it was received">${esc(rep.text)}</textarea>
      </div>
      <div class="field">
        <label for="rf-grace-${esc(r.id)}">Where I saw God’s grace <span class="muted">(optional)</span></label>
        <textarea id="rf-grace-${esc(r.id)}" name="grace" rows="2" maxlength="2000">${esc(rep.grace)}</textarea>
      </div>
      <div class="field">
        <label for="rf-next-${esc(r.id)}">Next time I want to… <span class="muted">(optional)</span></label>
        <textarea id="rf-next-${esc(r.id)}" name="next" rows="2" maxlength="2000">${esc(rep.next)}</textarea>
      </div>
      <fieldset>
        <legend>Where it stands</legend>
        <div class="chips">
          ${Object.entries(REPAIR_STATUS).map(([k, label]) => `
            <label class="chip"><input type="radio" name="status" value="${k}"${(r.status === 'open' && !r.repair ? 'repaired' : r.status) === k ? ' checked' : ''}><span>${esc(label)}</span></label>`).join('')}
        </div>
      </fieldset>
      <div class="button-row">
        <button type="submit" class="btn btn-primary">Save</button>
        <button type="button" class="btn btn-quiet" data-repair="${esc(r.id)}">Cancel</button>
      </div>
    </form>`;
}

function wireRepairForm(root, all, form) {
  const r = all.find((x) => x.id === form.dataset.repairForm);
  form.querySelector('[data-repair]').addEventListener('click', () => {
    repairing = null;
    render(root);
    $(`#rp-${CSS.escape(r.id)} [data-repair]`, root)?.focus();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const status = data.get('status') || 'repaired';
    setRepair(r.date, r.id, {
      actions: data.getAll('action'), text: data.get('text') || '', grace: data.get('grace') || '', next: data.get('next') || '', status,
    });
    repairing = null;
    render(root);
    toast(status === 'open' ? 'Saved. It stays open for now.'
      : status === 'god' ? 'Saved. Left in God’s hands.' : 'Made right. Thank God for his grace.', 3500);
    const moved = $(`#rp-${CSS.escape(r.id)}`, root);
    moved?.setAttribute('tabindex', '-1');
    moved?.focus();
  });
}

/** What keeps driving me, and how long things stay open. */
function patterns(all) {
  const counts = new Map();
  for (const r of all) for (const d of r.drivers) counts.set(d, (counts.get(d) || 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const repaired = all.filter((r) => r.status === 'repaired' && r.repair?.at);
  const waits = repaired.map((r) => daysBetween(r.date, dayKey(new Date(r.repair.at)))).sort((a, b) => a - b);
  const median = waits.length ? waits[Math.floor(waits.length / 2)] : null;
  const v = REPENT_VERSES.mercy;
  return `
    <section aria-labelledby="pattern-label">
      <h2 class="section-label" id="pattern-label">Patterns</h2>
      <p><a class="btn btn-quiet btn-wide btn-god" href="#timeline">See them across the year on a timeline →</a></p>
      <div class="card">
        ${top.length ? `
          <p class="lbl">What drives me most often</p>
          <ul class="word-cloud">${top.map(([k, n]) => `<li><span>${esc(DRIVERS[k])} <span class="muted">${n}</span></span></li>`).join('')}</ul>`
          : '<p class="muted small">Tag what was driving you and the patterns will show here.</p>'}
        <p>${repaired.length} made right${median !== null ? `, usually ${median < 1 ? 'the same day' : `within ${median} day${median === 1 ? '' : 's'}`}` : ''}.
          ${all.filter((r) => r.status === 'god').length ? `${all.filter((r) => r.status === 'god').length} left with God.` : ''}</p>
        <p class="verse-inline">“${esc(v.text)}” <span class="muted small">${esc(v.ref)} (NIV)</span></p>
      </div>
    </section>`;
}

function daysBetween(a, b) {
  return Math.max(0, Math.round((parseKey(b) - parseKey(a)) / 86400000));
}
