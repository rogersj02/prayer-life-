/**
 * views/evening.js — Evening (Reflect)
 * Three short prompts. Answers save quietly as you type.
 */

import { EVENING_PROMPTS, CLOSING_LINE, MOMENT_KINDS } from '../content.js';
import { dayKey, formatDay } from '../dates.js';
import { getDay, listRepents, setReflection } from '../store.js';
import { handoff as repentHandoff } from './repair.js';
import { esc, $, debounce, flash, toast } from '../dom.js';

export const title = 'Evening';

export function render(root) {
  const today = dayKey();
  const day = getDay(today);
  const openCount = listRepents().filter((r) => r.status === 'open').length;

  root.innerHTML = `
    <header class="screen-head">
      <p class="eyebrow">${esc(formatDay(today))}</p>
      <h1 class="screen-title" tabindex="-1">Evening</h1>
      <p class="lede">Look back with kindness. Notice; don’t grade.</p>
    </header>

    ${day.moments.length ? `
      <p class="card day-glance">${esc(glance(day.moments))} <a href="#carry">See them</a></p>` : ''}

    <form class="card reflect-form" id="reflect-form">
      ${EVENING_PROMPTS.map((p) => `
        <div class="field">
          <label for="reflect-${p.key}">${esc(p.label)}</label>
          <textarea id="reflect-${p.key}" name="${p.key}" rows="3">${esc(day.reflection[p.key])}</textarea>
        </div>`).join('')}
      <button type="submit" class="btn btn-primary btn-wide">Save</button>
      <p class="status" id="reflect-status" role="status"></p>
    </form>

    <section class="card" aria-labelledby="repent-label">
      <h2 class="card-label" id="repent-label">Repentance &amp; repair</h2>
      <p>Was there a time today I went my own way instead of God’s, and it hurt someone or made things harder?
        Log it here, then come back when you’ve made it right.</p>
      <p class="muted small">Already wrote it in your journal or as a moment? Tap Edit on it and choose
        “Move to Repentance &amp; repair”.</p>
      <div class="button-row">
        <a class="btn btn-quiet" href="#repair" data-repent-open>Log it</a>
        <a class="btn btn-quiet" href="#repair">${openCount ? `${openCount} still open` : 'See all'}</a>
      </div>
    </section>

    <p class="closing">${esc(CLOSING_LINE)}</p>
  `;

  const status = $('#reflect-status', root);
  const saveField = debounce((field, value) => {
    setReflection(today, field, value);
    flash(status, 'Saved', 1500);
  }, 500);

  $('#reflect-form', root).addEventListener('input', (e) => {
    if (e.target.matches('textarea')) {
      autoGrow(e.target);
      saveField(e.target.name, e.target.value);
    }
  });
  // Save immediately if the user leaves the field before the pause.
  $('#reflect-form', root).addEventListener('focusout', (e) => {
    if (e.target.matches('textarea')) setReflection(today, e.target.name, e.target.value);
  });
  // The Save button: save every answer now (they also save as you type).
  $('#reflect-form', root).addEventListener('submit', (e) => {
    e.preventDefault();
    root.querySelectorAll('#reflect-form textarea').forEach((t) => setReflection(today, t.name, t.value));
    flash(status, 'Saved ✓', 3000);
    toast('Evening saved');
  });
  root.querySelectorAll('textarea').forEach(autoGrow);
  $('[data-repent-open]', root).addEventListener('click', () => repentHandoff({ open: true }));
}

/**
 * "Today you noted 1 moment: made space."
 * "Today you noted 3 moments: made space (2) and rushed to fix (1)."
 */
function glance(moments) {
  const counts = new Map();
  for (const m of moments) counts.set(m.kind, (counts.get(m.kind) || 0) + 1);
  const parts = Object.keys(MOMENT_KINDS)
    .filter((k) => counts.has(k))
    .map((k) => {
      const label = MOMENT_KINDS[k].short.toLowerCase();
      return [...counts.values()].some((c) => c > 1) ? `${label} (${counts.get(k)})` : label;
    });
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
  const n = moments.length;
  return `Today you noted ${n} moment${n === 1 ? '' : 's'}: ${list}.`;
}

/** Let a textarea grow with its content so nothing is hidden. */
function autoGrow(el) {
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + 2}px`;
}
