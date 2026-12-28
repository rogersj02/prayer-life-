/**
 * views/evening.js — Evening (Reflect)
 * Three short prompts. Answers save quietly as you type. Save files tonight's
 * answers: the form is replaced by a "Filed tonight" card with an Edit button.
 */

import { EVENING_PROMPTS, CLOSING_LINE, MOMENT_KINDS } from '../content.js';
import { dayKey, formatDay } from '../dates.js';
import { getDay, listRepents, setReflection } from '../store.js';
import { handoff as repentHandoff } from './repair.js';
import { esc, $, debounce, flash, toast } from '../dom.js';
import { flowBar, nextCard } from './flow.js';
import { countKinds } from '../moment-kinds.js';

export const title = 'Evening';

let editingDate = ''; // the day whose filed answers are open again for editing

export function render(root) {
  const today = dayKey();
  const day = getDay(today);
  const openCount = listRepents().filter((r) => r.status === 'open').length;
  const answered = EVENING_PROMPTS.filter((p) => day.reflection[p.key].trim());
  const filed = answered.length > 0 && editingDate !== today;

  root.innerHTML = `
    ${flowBar('evening')}
    <header class="screen-head">
      <p class="eyebrow">${esc(formatDay(today))}</p>
      <h1 class="screen-title" tabindex="-1">Evening</h1>
      <p class="lede">Look back with kindness. Notice; don’t grade.</p>
    </header>

    ${day.moments.length ? `
      <p class="card day-glance">${esc(glance(day.moments))} <a href="#carry">See them</a></p>` : ''}

    ${filed ? `
    <section class="card reflect-filed" aria-labelledby="filed-label">
      <h2 class="card-label" id="filed-label" tabindex="-1">✓ Filed tonight</h2>
      <dl class="reflections">
        ${answered.map((p) => `<dt>${esc(p.label)}</dt><dd>${esc(day.reflection[p.key])}</dd>`).join('')}
      </dl>
      <p class="muted small">It’s kept in your Journal under today.</p>
      <div class="button-row">
        <button type="button" class="btn btn-quiet btn-small" id="reflect-edit">Edit or add to it</button>
        <a class="btn btn-quiet btn-small" href="#journal" id="reflect-journal">See it in the Journal</a>
      </div>
    </section>` : `
    <form class="card reflect-form" id="reflect-form">
      ${EVENING_PROMPTS.map((p) => `
        <div class="field">
          <label for="reflect-${p.key}">${esc(p.label)}${p.optional ? ' <span class="muted small">(optional)</span>' : ''}</label>
          <textarea id="reflect-${p.key}" name="${p.key}" rows="3">${esc(day.reflection[p.key])}</textarea>
        </div>`).join('')}
      <button type="submit" class="btn btn-primary btn-wide">Save</button>
      <p class="status" id="reflect-status" role="status"></p>
    </form>`}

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
    ${nextCard('evening')}
  `;

  $('[data-repent-open]', root).addEventListener('click', () => repentHandoff({ open: true }));
  if (filed) {
    $('#reflect-journal', root).addEventListener('click', () => sessionStorage.setItem('safe-and-seen:journal-section', 'days'));
    $('#reflect-edit', root).addEventListener('click', () => {
      editingDate = today;
      render(root);
      const first = root.querySelector('#reflect-form textarea');
      first?.focus();
    });
    return;
  }

  const status = $('#reflect-status', root);
  const saveField = debounce((field, value) => {
    setReflection(today, field, value);
    flash(status, 'Saved', 1500);
  }, 500);

  $('#reflect-form', root).addEventListener('input', (e) => {
    if (e.target.matches('textarea')) {
      editingDate = today; // keep the form open (e.g. if a sync redraws the screen) until Save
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
    const any = EVENING_PROMPTS.some((p) => getDay(today).reflection[p.key].trim());
    if (!any) {
      toast('Nothing to save yet');
      return;
    }
    editingDate = '';
    render(root); // the form clears and tonight's answers are filed as a card
    toast('Evening saved and filed');
    const h = $('#filed-label', root);
    h.scrollIntoView({ block: 'center' });
    h.focus({ preventScroll: true });
  });
  root.querySelectorAll('textarea').forEach(autoGrow);
}

/**
 * "Today you noted 1 moment: made space."
 * "Today you noted 3 moments: made space (2) and rushed to fix (1)."
 * Each moment counts once in the total and once under each thing chosen, so
 * with several choices the labels can add up to more than the total.
 */
function glance(moments) {
  const { total: n, byKind, byTone } = countKinds(moments);
  const labelled = [...byKind.values()].reduce((a, b) => a + b, 0);
  const showCounts = [...byKind.values()].some((c) => c > 1) || labelled > n;
  const parts = Object.keys(MOMENT_KINDS)
    .filter((k) => byKind.has(k))
    .map((k) => {
      const label = MOMENT_KINDS[k].short.toLowerCase();
      return showCounts ? `${label} (${byKind.get(k)})` : label;
    });
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
  let out = `Today you noted ${n} moment${n === 1 ? '' : 's'}: ${list}.`;
  if (labelled > n) out += ' Some moments have more than one.';
  if (byTone.open && byTone.closed) {
    out += ` ${byTone.open} with room made and ${byTone.closed} with a door closed (a moment can be in both).`;
  }
  return out;
}

/** Let a textarea grow with its content so nothing is hidden. */
function autoGrow(el) {
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + 2}px`;
}
