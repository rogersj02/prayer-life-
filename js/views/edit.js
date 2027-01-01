/**
 * views/edit.js — edit anything you've saved, from anywhere.
 * openEditor(id, onDone) opens a sheet for a moment, a "God showed up" note,
 * a work event, a journal entry, a handwritten page's text, or the logged part
 * of a Repentance & repair entry. openEventEditor(event, onDone) does the
 * same for a season or trip on the timeline.
 * Journal entries, notes and moments can also be moved to Repentance & repair.
 */

import { DRIVERS, OTHER_PERSON, SEASONS } from '../content.js';
import { kindChips, momentKinds, readKinds, tickedKinds } from '../moment-kinds.js';
import { formatDay } from '../dates.js';
import {
  allPeople, findItem, removeLifeEvent, removeMoment, removeNoticed, removeRepent, removeWork,
  setPageText, updateEntry, updateLifeEvent, updateMoment, updateNoticed, updateRepent, updateWork,
} from '../store.js';
import { esc, toast } from '../dom.js';
import { handoff as repentHandoff } from './repair.js';
import { entryHeading } from './entry.js';
import { deleteEntry, deletePage } from './pages.js';

const TITLES = {
  moments: 'Edit moment', noticed: 'Edit note', work: 'Edit work event', entries: 'Edit journal entry',
  pages: 'Edit what the page says', repents: 'Edit what happened',
};
const MOVABLE = new Set(['moments', 'noticed', 'entries']);

/** Edit the saved item with this id. onDone() runs after a save, removal or move. */
export function openEditor(id, onDone = () => {}) {
  const found = findItem(id);
  if (!found) return;
  const { type, date, item } = found;
  sheet({
    title: TITLES[type],
    sub: formatDay(date),
    body: fields(type, item),
    canRemove: true,
    canMove: MOVABLE.has(type),
    onSave(form) {
      const v = (n) => form.elements[n]?.value ?? '';
      if (type === 'moments') {
        if (!v('text').trim()) return 'Add a few words about what happened.';
        updateMoment(date, id, { who: v('who'), text: v('text'), note: v('note'), kinds: readKinds(form) });
      } else if (type === 'noticed') {
        if (!v('text').trim()) return 'Write a few words.';
        updateNoticed(date, id, v('text'));
      } else if (type === 'work') {
        if (!v('title').trim()) return 'Say what’s happening.';
        updateWork(date, id, { title: v('title'), context: v('context') });
      } else if (type === 'entries') {
        updateEntry(date, id, v('text'), v('title').trim(), tickedKinds(form));
      } else if (type === 'pages') {
        setPageText(date, id, v('text'));
      } else if (type === 'repents') {
        if (!v('text').trim()) return 'Say briefly what happened.';
        updateRepent(date, id, {
          who: v('who'), text: v('text').trim(), led: v('led').trim(), prayer: v('prayer').trim(),
          drivers: [...form.querySelectorAll('input[name=driver]:checked')].map((i) => i.value),
        });
      }
      toast('Saved');
      onDone();
      return null;
    },
    onRemove() {
      ({ moments: removeMoment, noticed: removeNoticed, work: removeWork, entries: deleteEntry, pages: deletePage, repents: removeRepent })[type](date, id);
      toast('Removed');
      onDone();
    },
    onMove() {
      const text = type === 'moments' ? [item.text, item.note].filter(Boolean).join('. ') : item.text;
      repentHandoff({ open: true, text, who: type === 'moments' ? item.who : '', from: { type, date, id } });
      location.hash = '#repair';
    },
  });
}

/**
 * The season fields shared by the add form (timeline) and the editor: what
 * kind of season it is, a line on what's going on, and "still going" for a
 * season with no end in sight. `p` prefixes the ids. Hidden for trips.
 */
export function seasonFields(p, e = {}) {
  const hide = e.kind ? ' hidden' : '';
  return `
    <div class="field" data-season-only${hide}><label for="${p}-season">What kind of season
      <span class="muted">(optional)</span></label>
      <select id="${p}-season" name="season">
        <option value="">Just an event</option>
        ${Object.entries(SEASONS).map(([k, s]) => `<option value="${k}"${e.season === k ? ' selected' : ''}>${esc(s.label)}</option>`).join('')}
      </select></div>
    <div class="field" data-season-only${hide}><label for="${p}-note">What’s going on <span class="muted">(optional)</span></label>
      <textarea id="${p}-note" name="note" rows="3" maxlength="400">${esc(e.note || '')}</textarea></div>`;
}

export function stillGoingField(p, e = {}) {
  return `<label class="check-row" data-season-only${e.kind ? ' hidden' : ''}><input type="checkbox" id="${p}-ongoing" name="ongoing"
    ${e.ongoing && !e.kind ? 'checked' : ''}><span>Still going, no end date yet</span></label>`;
}

/** Show the season fields only for a season or event, and switch off the end date while it's still going. */
export function wireSeasonFields(form, p) {
  const kind = form.querySelector(`#${p}-kind`);
  const on = form.querySelector(`#${p}-ongoing`);
  const end = form.querySelector(`#${p}-end`);
  const sync = () => {
    const trip = Boolean(kind.value);
    form.querySelectorAll('[data-season-only]').forEach((x) => { x.hidden = trip; });
    if (on) end.disabled = !trip && on.checked;
  };
  kind.addEventListener('change', sync);
  on?.addEventListener('change', sync);
  sync();
}

/** Edit a season, event or trip. */
export function openEventEditor(e, onDone = () => {}) {
  const away = e.ongoing && e.kind; // on a trip now: it ends when you tap Home
  sheet({
    title: e.kind ? 'Edit trip' : 'Edit season or event',
    sub: '',
    body: `
      <div class="field"><label for="ed-kind">Kind</label>
        <select id="ed-kind" name="kind"${away ? ' disabled' : ''}>
          <option value=""${e.kind ? '' : ' selected'}>A season or event</option>
          <option value="work"${e.kind === 'work' ? ' selected' : ''}>A work trip</option>
          <option value="personal"${e.kind === 'personal' ? ' selected' : ''}>A personal trip</option>
        </select></div>
      <div class="field"><label for="ed-name">Name</label>
        <input id="ed-name" name="name" type="text" maxlength="80" value="${esc(e.name)}"></div>
      ${seasonFields('ed', e)}
      <div class="ev-dates">
        <div class="field"><label for="ed-start">From</label><input id="ed-start" name="start" type="date" value="${esc(e.start)}"></div>
        <div class="field"><label for="ed-end">To</label><input id="ed-end" name="end" type="date" value="${esc(e.ongoing ? '' : e.end)}"
          ${away ? 'disabled aria-describedby="ed-ongoing"' : ''}></div>
      </div>
      ${away ? '<p class="muted small" id="ed-ongoing">You’re on this trip now. Tap Home on Morning or Today when you’re back.</p>' : stillGoingField('ed', e)}`,
    canRemove: true,
    canMove: false,
    onOpen(form) { if (!away) wireSeasonFields(form, 'ed'); },
    onSave(form) {
      const v = (n) => form.elements[n].value;
      if (!v('name').trim()) return 'Give it a name.';
      if (!v('start')) return 'Choose when it started.';
      if (away) {
        updateLifeEvent(e.id, { name: v('name'), start: v('start') });
      } else {
        const kind = v('kind');
        const ongoing = !kind && form.elements.ongoing.checked;
        const end = ongoing ? v('start') : v('end') || v('start');
        if (end < v('start')) return 'It needs to end after it starts.';
        updateLifeEvent(e.id, {
          name: v('name'), start: v('start'), end, kind, ongoing,
          season: kind ? '' : v('season'), note: kind ? '' : v('note'),
        });
      }
      toast('Saved');
      onDone();
      return null;
    },
    onRemove() {
      removeLifeEvent(e.id);
      toast('Removed');
      onDone();
    },
  });
}

function fields(type, item) {
  const area = (name, label, value, rows = 4, hint = '') => `
    <div class="field"><label for="ed-${name}">${label}${hint ? ` <span class="muted">${hint}</span>` : ''}</label>
      <textarea id="ed-${name}" name="${name}" rows="${rows}">${esc(value || '')}</textarea></div>`;
  const people = (current, extra = []) => {
    const list = [...allPeople().filter((p) => p !== OTHER_PERSON), ...extra, OTHER_PERSON];
    if (current && !list.includes(current)) list.unshift(current);
    return list.map((p) => `<option${p === current ? ' selected' : ''}>${esc(p)}</option>`).join('');
  };
  if (type === 'moments') {
    return `
      <div class="field"><label for="ed-who">Who was it with?</label><select id="ed-who" name="who">${people(item.who)}</select></div>
      <div class="field"><label for="ed-text">What happened?</label>
        <input id="ed-text" name="text" type="text" maxlength="200" value="${esc(item.text)}"></div>
      ${area('note', 'Tell more', item.note, 4, '(optional)')}
      <fieldset class="field"><legend>How did I show up?</legend>
        <p class="muted small kind-hint">Choose all that fit.</p>
        <div class="chips kind-chips" role="group">${kindChips(momentKinds(item))}</div>
        <p class="muted small kind-hint">Or something done for me:</p>
        <div class="chips kind-chips">${kindChips(momentKinds(item), { grace: true })}</div>
      </fieldset>`;
  }
  if (type === 'work') {
    return `
      <div class="field"><label for="ed-title">What’s happening?</label>
        <input id="ed-title" name="title" type="text" maxlength="120" value="${esc(item.title)}"></div>
      ${area('context', 'Context', item.context, 4, '(optional)')}
      <p class="muted small">The verse you were given stays the same.</p>`;
  }
  if (type === 'repents') {
    return `
      <div class="field"><label for="ed-who">Who did it affect?</label>
        <select id="ed-who" name="who"><option value="">No one in particular</option>${people(item.who, ['Myself', 'God'])}</select></div>
      ${area('text', 'What happened?', item.text, 3)}
      <fieldset><legend>What was driving me?</legend><div class="chips">
        ${Object.entries(DRIVERS).map(([k, label]) => `<label class="chip"><input type="checkbox" name="driver" value="${k}"
          ${item.drivers.includes(k) ? 'checked' : ''}><span>${esc(label)}</span></label>`).join('')}</div></fieldset>
      ${area('led', 'What did it lead to?', item.led, 3, '(optional)')}
      ${area('prayer', 'A word to God', item.prayer, 2, '(optional)')}`;
  }
  if (type === 'entries') {
    return `
      <div class="field"><label for="ed-title">Title <span class="muted">(optional, shows when it’s folded)</span></label>
        <input id="ed-title" name="title" type="text" maxlength="120" value="${esc(item.title || '')}"
          placeholder="${esc(entryHeading({ ...item, title: '' }))}"></div>
      ${area('text', 'Entry', item.text, 8)}
      <fieldset class="field writer-kinds"><legend>How did I show up? <span class="muted">(optional)</span></legend>
        <div class="chips kind-chips" role="group">${kindChips(item.kind ? momentKinds(item) : [])}</div></fieldset>`;
  }
  const label = { noticed: 'Where did God show up?', pages: 'What the page says' }[type];
  return area('text', label, item.text, type === 'entries' ? 8 : 4);
}

/** A full-screen sheet with Save, Cancel, and optional Remove and Move. */
function sheet({ title, sub, body, canRemove, canMove, onSave, onRemove, onMove, onOpen }) {
  const opener = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.className = 'edit-sheet';
  dialog.setAttribute('aria-labelledby', 'edit-sheet-h');
  dialog.innerHTML = `
    <form method="dialog" class="edit-form" novalidate>
      <h2 id="edit-sheet-h" class="card-label">${esc(title)}</h2>
      ${sub ? `<p class="muted small">${esc(sub)}</p>` : ''}
      ${body}
      <p class="field-error" aria-live="polite" data-error></p>
      <div class="button-row">
        <button type="submit" class="btn btn-primary" value="save">Save</button>
        <button type="button" class="btn btn-quiet" data-cancel>Cancel</button>
      </div>
      ${canMove ? `<div class="edit-move">
        <p class="muted small">Realised this was a time you went your own way?</p>
        <button type="button" class="btn btn-quiet" data-move>Move to Repentance &amp; repair</button>
      </div>` : ''}
      ${canRemove ? '<p><button type="button" class="link-button" data-remove>Remove</button></p>' : ''}
    </form>`;
  document.body.append(dialog);
  const close = () => {
    dialog.close();
    dialog.remove();
    if (opener && document.contains(opener)) opener.focus();
  };
  const form = dialog.querySelector('form');
  onOpen?.(form);
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const problem = onSave(form);
    if (problem) {
      form.querySelector('[data-error]').textContent = problem;
      return;
    }
    close();
  });
  dialog.querySelector('[data-cancel]').addEventListener('click', close);
  dialog.addEventListener('cancel', (ev) => { ev.preventDefault(); close(); });
  dialog.querySelector('[data-remove]')?.addEventListener('click', (ev) => {
    const b = ev.currentTarget;
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Tap again to remove'; return; }
    close();
    onRemove();
  });
  dialog.querySelector('[data-move]')?.addEventListener('click', () => {
    dialog.close();
    dialog.remove();
    onMove();
  });
  dialog.showModal();
  dialog.querySelector('input:not([type=checkbox]):not([disabled]), textarea, select')?.focus();
}
