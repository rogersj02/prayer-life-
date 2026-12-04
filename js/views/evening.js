/**
 * views/evening.js — Evening (Reflect)
 * Three short prompts. Answers save quietly as you type.
 */

import { EVENING_PROMPTS, CLOSING_LINE, MOMENT_KINDS } from '../content.js';
import { dayKey, formatDay } from '../dates.js';
import { getDay, setReflection } from '../store.js';
import { esc, $, debounce, flash } from '../dom.js';

export const title = 'Evening';

export function render(root) {
  const today = dayKey();
  const day = getDay(today);
  const madeSpace = day.moments.filter((m) => m.kind === 'space').length;
  const guarded = day.moments.length - madeSpace;

  root.innerHTML = `
    <header class="screen-head">
      <p class="eyebrow">${esc(formatDay(today))}</p>
      <h1 class="screen-title" tabindex="-1">Evening</h1>
      <p class="lede">Look back with kindness. Notice; don’t grade.</p>
    </header>

    ${day.moments.length ? `
      <p class="card day-glance">
        Today you noted ${day.moments.length} moment${day.moments.length === 1 ? '' : 's'}:
        ${madeSpace} where you ${esc(MOMENT_KINDS.space.short.toLowerCase())},
        ${guarded} where you ${esc(MOMENT_KINDS.guarded.short.toLowerCase())}.
        <a href="#carry">See them</a>
      </p>` : ''}

    <form class="card reflect-form" id="reflect-form">
      ${EVENING_PROMPTS.map((p) => `
        <div class="field">
          <label for="reflect-${p.key}">${esc(p.label)}</label>
          <textarea id="reflect-${p.key}" name="${p.key}" rows="3">${esc(day.reflection[p.key])}</textarea>
        </div>`).join('')}
      <p class="status" id="reflect-status" role="status"></p>
    </form>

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
  root.querySelectorAll('textarea').forEach(autoGrow);
}

/** Let a textarea grow with its content so nothing is hidden. */
function autoGrow(el) {
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + 2}px`;
}
