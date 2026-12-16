/**
 * moment-kinds.js — the "How did I show up?" chips, where several can be
 * chosen. Tap to add, tap again to remove. "Just noting it" stands alone
 * (choosing it clears the others, choosing another clears it), and
 * "They prayed for me" is chosen on its own, as before.
 * Used by the Today form and the Edit sheet.
 */

import { GRACE_KIND, MOMENT_KINDS, NEUTRAL_KIND, cleanKinds, momentKinds } from './content.js';
import { esc } from './dom.js';

export { momentKinds };

/** The chips for one group of tones, as checkboxes. */
export function kindChips(selected = [], { grace = false } = {}) {
  const on = new Set(selected);
  return Object.entries(MOMENT_KINDS)
    .filter(([, k]) => (k.tone === 'grace') === grace)
    .map(([kind, k]) => `
      <label class="chip kind-chip kind-${k.tone}">
        <input type="checkbox" name="kinds" value="${kind}" data-kind-chip${on.has(kind) ? ' checked' : ''}>
        <span>${esc(k.label)}</span>
      </label>`).join('');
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
