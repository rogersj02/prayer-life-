/**
 * views/today.js — Today (Carry)
 * The day's anchor verse, a quick way to note a "moment", and today's list.
 */

import { VERSES, MOMENT_KINDS, DEFAULT_KIND } from '../content.js';
import { dayKey, pickForDay, formatTime } from '../dates.js';
import { addMoment, addPerson, allPeople, getDay, removeMoment } from '../store.js';
import { esc, $, flash, toast } from '../dom.js';
import { handoff as repentHandoff } from './repair.js';
import { daySwitch, flowBar, nextCard } from './flow.js';

export const title = 'Today';
export const tab = 'carry';

// Remember the last chosen person while the app is open.
let lastWho = 'Wife';

export function render(root) {
  const today = dayKey();
  const verse = pickForDay(VERSES, today);

  root.innerHTML = `
    ${flowBar('day')}
    <header class="screen-head">
      <p class="eyebrow">Carry it through the day</p>
      <h1 class="screen-title" tabindex="-1">Today</h1>
    </header>
    ${daySwitch('carry')}

    <figure class="card verse">
      <blockquote><p>${esc(verse.text)}</p></blockquote>
      <figcaption>${esc(verse.ref)} <span class="muted">(NIV)</span></figcaption>
    </figure>

    <form class="card moment-form" id="moment-form" novalidate>
      <h2 class="card-label">Note a moment</h2>

      <fieldset>
        <legend>Who was it with?</legend>
        <div class="chips" id="people-chips"></div>
        <div class="add-person" id="add-person"></div>
      </fieldset>

      <div class="field">
        <label for="moment-text">What happened?</label>
        <input id="moment-text" name="text" type="text" maxlength="200" autocomplete="off"
               placeholder="A short headline, e.g. Fishing with the boys" aria-describedby="moment-error">
        <p class="field-error" id="moment-error" aria-live="polite"></p>
      </div>

      <div class="field">
        <label for="moment-note">Tell more <span class="muted">(optional)</span></label>
        <textarea id="moment-note" name="note" rows="4" maxlength="3000"
                  placeholder="How it went, what you felt, what you noticed about them"></textarea>
      </div>

      <fieldset>
        <legend>How did I show up? <span class="muted">(optional)</span></legend>
        <div class="chips kind-chips">
          ${Object.entries(MOMENT_KINDS).filter(([, k]) => k.tone !== 'grace').map(([kind, k]) => `
            <label class="chip kind-chip kind-${k.tone}">
              <input type="radio" name="kind" value="${kind}">
              <span>${esc(k.label)}</span>
            </label>`).join('')}
        </div>
      </fieldset>

      <fieldset>
        <legend>Or was it something done for me?</legend>
        <div class="chips kind-chips">
          ${Object.entries(MOMENT_KINDS).filter(([, k]) => k.tone === 'grace').map(([kind, k]) => `
            <label class="chip kind-chip kind-${k.tone}">
              <input type="radio" name="kind" value="${kind}">
              <span>${esc(k.label)}</span>
            </label>`).join('')}
        </div>
        <p class="muted small">Choose who prayed above, and what they prayed in “Tell more”. These are counted in
          Your year as times God showed up through someone.</p>
      </fieldset>

      <button type="submit" class="btn btn-primary btn-wide">Save moment</button>
      <p class="status" id="moment-status" role="status"></p>
      <p class="small repent-link" id="repent-suggest"><a href="#repair" data-to-repent>Went my own way? Log it under Repentance &amp; repair →</a></p>
    </form>

    <section aria-labelledby="today-moments-label">
      <h2 class="section-label" id="today-moments-label">Today’s moments</h2>
      <ul class="moment-list" id="today-moments"></ul>
    </section>
    ${nextCard('day')}
  `;

  renderChips(root);
  renderList(root, today);
  wireForm(root, today);
}

function renderChips(root, selected = lastWho) {
  const people = allPeople();
  if (!people.includes(selected)) selected = people[0];
  $('#people-chips', root).innerHTML = people.map((p) => `
    <label class="chip">
      <input type="radio" name="who" value="${esc(p)}" ${p === selected ? 'checked' : ''}>
      <span>${esc(p)}</span>
    </label>`).join('');
}

function renderList(root, today) {
  const list = $('#today-moments', root);
  const { moments } = getDay(today);
  if (!moments.length) {
    list.innerHTML = `<li class="empty">Nothing yet. Small moments count.</li>`;
    return;
  }
  list.innerHTML = [...moments].reverse().map((m) => momentItem(m, true)).join('');
  list.querySelectorAll('[data-remove]').forEach((btn) =>
    btn.addEventListener('click', () => {
      removeMoment(today, btn.dataset.remove);
      renderList(root, today);
      flash($('#moment-status', root), 'Moment removed.');
      $('#moment-text', root).focus();
    }));
}

/** Shared markup for one moment (also used by the journal). */
export function momentItem(m, removable = false) {
  return `
    <li class="moment moment-${MOMENT_KINDS[m.kind].tone}">
      <div class="moment-meta">
        <span class="moment-who">${esc(m.who)}</span>
        <span class="tag tag-${MOMENT_KINDS[m.kind].tone}">${esc(MOMENT_KINDS[m.kind].short)}</span>
        <time class="muted" datetime="${esc(m.at)}">${esc(formatTime(m.at))}</time>
      </div>
      <p class="moment-text">${esc(m.text)}</p>
      ${m.note ? `<p class="moment-note">${esc(m.note)}</p>` : ''}
      <button type="button" class="link-button edit-link" data-edit-item="${esc(m.id)}"
        aria-label="Edit moment: ${esc(m.text)}">Edit</button>
      ${removable ? `<button type="button" class="icon-button" data-remove="${esc(m.id)}"
          aria-label="Remove moment: ${esc(m.text)}">×</button>` : ''}
    </li>`;
}

function wireForm(root, today) {
  const form = $('#moment-form', root);
  const input = $('#moment-text', root);
  const error = $('#moment-error', root);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
      error.textContent = 'Add a few words about what happened.';
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    const who = form.elements.who.value || 'Other';
    lastWho = who;
    const note = $('#moment-note', root);
    const kind = form.elements.kind.value || DEFAULT_KIND;
    const noteText = note.value;
    addMoment(today, { who, text, note: noteText, kind });
    // After a moment where I shut down or pushed, offer to log it for repair.
    const suggest = $('#repent-suggest', root);
    if (MOMENT_KINDS[kind].tone === 'closed') {
      suggest.innerHTML = '<a href="#repair" data-to-repent>Want to make this right? Log it under Repentance &amp; repair →</a>';
      suggest.dataset.who = who;
      suggest.dataset.text = [text, noteText.trim()].filter(Boolean).join('. ');
    } else {
      suggest.innerHTML = '<a href="#repair" data-to-repent>Went my own way? Log it under Repentance &amp; repair →</a>';
      delete suggest.dataset.who;
      delete suggest.dataset.text;
    }
    input.value = '';
    note.value = '';
    autoGrow(note);
    form.querySelectorAll('input[name="kind"]').forEach((r) => { r.checked = false; });
    input.removeAttribute('aria-invalid');
    error.textContent = '';
    renderList(root, today);
    const grace = MOMENT_KINDS[kind].tone === 'grace';
    flash($('#moment-status', root), grace ? `Saved. ${who} prayed for you. Thank God for them.` : 'Saved. Thank you for noticing.');
    toast(grace ? 'Saved: prayed for me' : 'Moment saved');
  });

  $('#moment-note', root).addEventListener('input', (e) => autoGrow(e.target));

  // Carry what's in the form (or the moment just saved) over to Repentance & repair.
  $('#repent-suggest', root).addEventListener('click', (e) => {
    if (!e.target.closest('[data-to-repent]')) return;
    const box = $('#repent-suggest', root);
    const typed = [input.value.trim(), $('#moment-note', root).value.trim()].filter(Boolean).join('. ');
    repentHandoff({
      open: true,
      who: box.dataset.who || (typed ? form.elements.who.value : ''),
      text: box.dataset.text || typed,
    });
  });

  input.addEventListener('input', () => {
    if (input.value.trim()) {
      error.textContent = '';
      input.removeAttribute('aria-invalid');
    }
  });

  wireAddPerson(root);
}

/** Let a textarea grow with its content so nothing is hidden. */
function autoGrow(el) {
  el.style.height = 'auto';
  el.style.height = `${Math.max(el.scrollHeight + 2, 120)}px`;
}

/** "+ Add a name" turns into a small inline field, without touching the rest of the form. */
function wireAddPerson(root) {
  const addBox = $('#add-person', root);
  addBox.innerHTML = '<button type="button" class="chip chip-add" id="show-add-person">+ Add a name</button>';
  $('#show-add-person', root).addEventListener('click', () => {
    addBox.innerHTML = `
      <label for="new-person" class="visually-hidden">New name</label>
      <input id="new-person" type="text" maxlength="30" placeholder="A name" autocomplete="off">
      <button type="button" class="btn btn-quiet" id="save-person">Add</button>`;
    const nameInput = $('#new-person', root);
    nameInput.focus();

    const close = (name) => {
      if (name) {
        lastWho = name;
        renderChips(root, name);
      }
      wireAddPerson(root);
      const target = name
        ? $(`#people-chips input[value="${CSS.escape(name)}"]`, root)
        : $('#show-add-person', root);
      target?.focus();
    };
    $('#save-person', root).addEventListener('click', () => close(addPerson(nameInput.value)));
    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        close(addPerson(nameInput.value));
      }
      if (e.key === 'Escape') close(null);
    });
  });
}
