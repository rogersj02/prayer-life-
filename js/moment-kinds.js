/**
 * moment-kinds.js — the "How did I show up?" chips, where several can be
 * chosen. Tap to add, tap again to remove. "Just noting it" stands alone
 * (choosing it clears the others, choosing another clears it), and
 * "They prayed for me" is chosen on its own, as before.
 * Used by the Today form and the Edit sheet.
 */

import { GRACE_KIND, MOMENT_KINDS, NEUTRAL_KIND, cleanKinds, momentKinds } from './content.js';
import { esc } from './dom.js';
import { addCustomKind, writtenEntries } from './store.js';

export { momentKinds };

/** The chips for one group of tones, as checkboxes. */
export function kindChips(selected = [], { grace = false } = {}) {
  const on = new Set(selected);
  const entries = Object.entries(MOMENT_KINDS)
    .filter(([kind, k]) => (k.tone === 'grace') === grace && (!k.hidden || on.has(kind)));
  // Your own choices sit with their tone; "Just noting it" stays last.
  const order = (k) => (k.tone === 'neutral' ? 3 : k.tone === 'closed' ? 2 : 1);
  entries.sort((a, b) => order(a[1]) - order(b[1]));
  return entries.map(([kind, k]) => kindChip(kind, k, on.has(kind))).join('')
    + (grace ? '' : `<button type="button" class="chip-add" data-add-kind>+ Add your own</button>
      <div class="add-kind" hidden>
        <label>Name it<input type="text" maxlength="40" data-kind-name placeholder="At peace, Not rushed…"></label>
        <div class="add-kind-tone" role="radiogroup" aria-label="Was it">
          <label class="chip"><input type="radio" name="kind-tone" value="open" checked><span>A way I made room</span></label>
          <label class="chip"><input type="radio" name="kind-tone" value="closed"><span>A way I pulled back</span></label>
        </div>
        <div class="button-row"><button type="button" class="btn btn-primary" data-kind-save>Add</button>
          <button type="button" class="btn btn-quiet" data-kind-cancel>Cancel</button></div>
      </div>`);
}

function kindChip(kind, k, checked) {
  return `
      <label class="chip kind-chip kind-${k.tone}">
        <input type="checkbox" name="kinds" value="${esc(kind)}" data-kind-chip${checked ? ' checked' : ''}>
        <span>${esc(k.label)}</span>
      </label>`;
}

/* "+ Add your own": name a new choice, then it's added, ticked, and kept for next time. */
if (typeof document !== 'undefined') {
  const boxOf = (el) => el.closest('.kind-chips');
  const close = (group, focusAdd) => {
    const box = group.querySelector('.add-kind');
    box.hidden = true;
    box.querySelector('[data-kind-name]').value = '';
    group.querySelector('[data-add-kind]').hidden = false;
    if (focusAdd) group.querySelector('[data-add-kind]').focus();
  };
  const saveKind = (group) => {
    const input = group.querySelector('[data-kind-name]');
    const tone = group.querySelector('input[name="kind-tone"]:checked')?.value || 'open';
    const id = addCustomKind(input.value, tone);
    if (!id) { input.focus(); return; }
    let chip = group.querySelector(`input[data-kind-chip][value="${CSS.escape(id)}"]`);
    if (!chip) {
      const neutral = group.querySelector(`input[data-kind-chip][value="${NEUTRAL_KIND}"]`)?.closest('label');
      const tmp = document.createElement('div');
      tmp.innerHTML = kindChip(id, MOMENT_KINDS[id], false);
      const label = tmp.firstElementChild;
      if (neutral) neutral.before(label); else group.querySelector('[data-add-kind]').before(label);
      chip = label.querySelector('input');
    }
    chip.checked = true;
    chip.dispatchEvent(new Event('change', { bubbles: true }));
    close(group);
    chip.focus();
  };
  document.addEventListener('click', (ev) => {
    const t = ev.target;
    const add = t.closest?.('[data-add-kind]');
    if (add) {
      const group = boxOf(add);
      add.hidden = true;
      group.querySelector('.add-kind').hidden = false;
      group.querySelector('[data-kind-name]').focus();
      return;
    }
    if (t.closest?.('[data-kind-save]')) saveKind(boxOf(t));
    else if (t.closest?.('[data-kind-cancel]')) close(boxOf(t), true);
  });
  document.addEventListener('keydown', (ev) => {
    if (!ev.target.matches?.('[data-kind-name]')) return;
    if (ev.key === 'Enter') { ev.preventDefault(); saveKind(boxOf(ev.target)); }
    if (ev.key === 'Escape') close(boxOf(ev.target), true);
  });
}

/** The options ticked in a box, with no fallback: [] when none (for journal entries). */
export function tickedKinds(box) {
  return [...box.querySelectorAll('input[name="kinds"]:checked')].map((i) => i.value);
}

/** The moments and journal entries that answer "How did I show up?", to count together. */
export function showedUpItems(day) {
  return [...day.moments, ...writtenEntries(day).filter((e) => e.kind)];
}

/** Every chosen option in a form (DEFAULT_KIND when none). */
export function readKinds(form) {
  return cleanKinds([...form.querySelectorAll('input[name="kinds"]:checked')].map((i) => i.value));
}

/** Keep the rules as chips are tapped, in any form on any screen. */
if (typeof document !== 'undefined') document.addEventListener('change', (ev) => {
  const input = ev.target;
  if (!input?.matches?.('input[data-kind-chip]') || !input.checked) return;
  const form = input.form || input.closest('form, .sheet, fieldset');
  if (!form) return;
  const others = [...form.querySelectorAll('input[data-kind-chip]')].filter((i) => i !== input);
  const alone = input.value === NEUTRAL_KIND || input.value === GRACE_KIND;
  for (const o of others) {
    if (alone || o.value === NEUTRAL_KIND || o.value === GRACE_KIND) o.checked = false;
  }
});

/** "Made space, Listened well" (short labels, in the order chosen). */
export function kindsText(m, { lower = false } = {}) {
  const text = momentKinds(m).map((k) => MOMENT_KINDS[k].short).join(', ');
  return lower ? text.toLowerCase() : text;
}

/** One coloured, ticked tag per choice. */
export function kindTags(m) {
  return momentKinds(m).map((k) =>
    `<span class="tag tag-${MOMENT_KINDS[k].tone}">${esc(MOMENT_KINDS[k].short)}</span>`).join('');
}

/** The tone of the moment's card: closed if any choice was, then open, grace, neutral. */
export function momentTone(m) {
  const tones = momentKinds(m).map((k) => MOMENT_KINDS[k].tone);
  return ['grace', 'closed', 'open'].find((t) => tones.includes(t)) || 'neutral';
}

/**
 * Count moments by choice: each moment once in `total`, once under each of
 * its choices, and once in each tone group it touches (so a moment with both
 * kinds of choice counts in both groups, but once in the total).
 */
export function countKinds(moments) {
  const byKind = new Map();
  const byTone = { open: 0, closed: 0, neutral: 0, grace: 0 };
  for (const m of moments) {
    const kinds = momentKinds(m);
    for (const k of kinds) byKind.set(k, (byKind.get(k) || 0) + 1);
    for (const t of new Set(kinds.map((k) => MOMENT_KINDS[k].tone))) byTone[t] += 1;
  }
  return { total: moments.length, byKind, byTone };
}
