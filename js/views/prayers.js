/**
 * views/prayers.js — Morning prayers (#prayers)
 * Write or paste your own prayers; they take turns on Morning with the
 * built-in ones. Yours are kept like your journal: on this device, and
 * encrypted in cloud sync. They are never part of the app's public code.
 */

import { addDays, dayKey } from '../dates.js';
import {
  addMyPrayer, listMorningPrayers, prayerForDay, removeMyPrayer, setPrayerOn, updateMyPrayer,
} from '../store.js';
import { esc, $, $$, toast } from '../dom.js';

export const title = 'Morning prayers';
export const tab = 'pray';

const BLANK = { id: null, name: '', text: '', source: '' };
let draft = { ...BLANK }; // what's in the form, kept if the screen redraws

export function render(root) {
  const all = listMorningPrayers();
  if (draft.id && !all.some((p) => p.id === draft.id)) draft = { ...BLANK };
  const today = prayerForDay(dayKey()).id;
  const tomorrow = prayerForDay(addDays(dayKey(), 1)).id;

  root.innerHTML = `
    <header class="screen-head">
      <p class="eyebrow"><a href="#pray">← Morning</a></p>
      <h1 class="screen-title" tabindex="-1">Morning prayers</h1>
      <p class="lede">One each day, taking turns. Add your own and it joins in tomorrow.</p>
    </header>

    <form class="card mp-form" id="mp-form" novalidate>
      <h2 class="card-label">${draft.id ? 'Edit prayer' : 'Add a prayer'}</h2>
      <div class="field">
        <label for="mp-name">Name</label>
        <input id="mp-name" type="text" maxlength="80" autocomplete="off" value="${esc(draft.name)}">
      </div>
      <div class="field">
        <label for="mp-text">Prayer</label>
        <textarea id="mp-text" maxlength="5000" placeholder="Write or paste it here" aria-describedby="mp-error">${esc(draft.text)}</textarea>
        <p class="field-error" id="mp-error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="mp-source">Where it’s from <span class="muted">(optional)</span></label>
        <input id="mp-source" type="text" maxlength="160" autocomplete="off" value="${esc(draft.source)}">
      </div>
      <div class="button-row">
        <button type="submit" class="btn btn-primary">${draft.id ? 'Save changes' : 'Add prayer'}</button>
        ${draft.id ? '<button type="button" class="btn btn-quiet" id="mp-cancel">Cancel</button>' : ''}
      </div>
      <p class="muted small">Private, like your journal: kept on this device, and encrypted if Cloud sync is on.</p>
    </form>

    <h2 class="section-label">Your rotation</h2>
    <ul class="mp-list">${all.map((p) => item(p, today, tomorrow)).join('')}</ul>
  `;

  wireForm(root);
  wireList(root);
}

function item(p, today, tomorrow) {
  const when = [p.id === today && 'Today', p.id === tomorrow && 'Tomorrow'].filter(Boolean);
  return `
    <li class="card mp-item" data-id="${esc(p.id)}">
      <h3 class="mp-name">${esc(p.name)} ${when.map((w) => `<span class="tag tag-prayed">${w}</span>`).join(' ')}</h3>
      <details>
        <summary>Read it</summary>
        <div class="mp-text">${p.stanzas.map((s) => `<p>${esc(s)}</p>`).join('')}</div>
        ${p.source ? `<p class="muted small">${esc(p.source)}</p>` : ''}
      </details>
      <label class="switch"><input type="checkbox" data-on ${p.on ? 'checked' : ''}
        aria-label="Include ${esc(p.name)} in the rotation"> <span>In the rotation</span></label>
      ${p.mine ? `<div class="button-row">
        <button type="button" class="btn btn-quiet btn-small" data-edit aria-label="Edit ${esc(p.name)}">Edit</button>
        <button type="button" class="btn btn-quiet btn-small btn-delete" data-delete aria-label="Delete ${esc(p.name)}">Delete</button>
      </div>` : ''}
    </li>`;
}

function wireForm(root) {
  for (const key of ['name', 'text', 'source']) {
    $(`#mp-${key}`, root).addEventListener('input', (e) => {
      draft[key] = e.target.value;
      if (key === 'text') $('#mp-error', root).textContent = '';
    });
  }
  $('#mp-form', root).addEventListener('submit', (e) => {
    e.preventDefault();
    if (!draft.text.trim()) {
      $('#mp-error', root).textContent = 'Write or paste the prayer first.';
      $('#mp-text', root).focus();
      return;
    }
    const { id, ...fields } = draft;
    draft = { ...BLANK };
    if (id) updateMyPrayer(id, fields);
    else addMyPrayer(fields);
    toast(id ? 'Prayer saved' : 'Prayer added');
    redraw(root);
  });
  $('#mp-cancel', root)?.addEventListener('click', () => {
    draft = { ...BLANK };
    redraw(root);
  });
}

function wireList(root) {
  for (const li of $$('.mp-item', root)) {
    const { id } = li.dataset;
    $('[data-on]', li).addEventListener('change', (e) => {
      if (!setPrayerOn(id, e.target.checked)) toast('Keep at least one in the rotation');
      redraw(root, `[data-id="${CSS.escape(id)}"] [data-on]`);
    });
    $('[data-edit]', li)?.addEventListener('click', () => {
      const p = listMorningPrayers().find((x) => x.id === id);
      draft = { id, name: p.name, text: p.text, source: p.source };
      render(root);
      window.scrollTo(0, 0);
      $('#mp-text', root).focus({ preventScroll: true });
    });
    $('[data-delete]', li)?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      if (!btn.dataset.armed) { // tap once to arm, again to delete
        btn.dataset.armed = '1';
        btn.textContent = 'Tap again to delete';
        btn.classList.add('armed');
        btn.removeAttribute('aria-label');
        return;
      }
      toast(removeMyPrayer(id) ? 'Prayer deleted' : 'Keep at least one in the rotation');
      redraw(root);
    });
  }
}

/** Draw again in place, keeping the scroll position and, where given, the focus. */
function redraw(root, focus = '.screen-title') {
  const y = window.scrollY;
  render(root);
  window.scrollTo(0, y);
  $(focus, root)?.focus({ preventScroll: true });
}
