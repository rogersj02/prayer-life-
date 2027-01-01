/**
 * app.js
 * Starts the app: picks a screen from the URL (#pray, #carry, #work,
 * #reflect, #journal), draws it, keeps the tab bar in step, and registers the
 * service worker for offline use.
 */

import * as home from './views/home.js';
import * as morning from './views/morning.js';
import * as today from './views/today.js';
import * as evening from './views/evening.js';
import * as work from './views/work.js';
import * as journal from './views/journal.js';
import * as journey from './views/journey.js';
import * as repair from './views/repair.js';
import * as timeline from './views/timeline.js';
import * as dwell from './views/dwell.js';
import { seedSampleIfNeeded, subscribe } from './store.js';
import { flowBar } from './views/flow.js';
import { scheduleReminder } from './reminders.js';
import { startSync } from './sync.js';
import { dayKey } from './dates.js';
import { openEditor } from './views/edit.js';
import { deleteEntry } from './views/pages.js';
import { inkOpen, openInk } from './views/ink.js';
import { toast } from './dom.js';

const ROUTES = { home, pray: morning, carry: today, work, reflect: evening, journal, journey, repair, timeline, dwell };
const main = document.getElementById('main');
let currentDay = dayKey();
let firstRender = true;

/** With no screen in the URL, open Home: it shows the day and lights up the next step. */
function defaultRoute() {
  return 'home';
}

function currentRoute() {
  const name = location.hash.replace('#', '');
  return ROUTES[name] ? name : defaultRoute();
}

function show() {
  const name = currentRoute();
  const view = ROUTES[name];

  document.body.dataset.screen = name;
  document.title = `${view.title} · Safe and Seen`;
  const tab = view.tab || name; // e.g. "Your year" lives under the Journal tab
  document.querySelectorAll('.tabbar a').forEach((a) => {
    if (a.dataset.route === tab) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  view.render(main);
  carryOutGo();

  // After a tab change, move focus to the new heading for screen readers,
  // and start at the top. Not on first load, so the page isn't jumpy.
  if (!firstRender) {
    window.scrollTo(0, 0);
    main.querySelector('.screen-title')?.focus({ preventScroll: true });
  }
  firstRender = false;
}

/** Finish a hop from Home: focus a field or press a button on the new screen (see flow.js go()). */
function carryOutGo() {
  const raw = sessionStorage.getItem('safe-and-seen:go');
  if (!raw) return;
  sessionStorage.removeItem('safe-and-seen:go');
  let ask = {};
  try { ask = JSON.parse(raw); } catch { return; }
  firstRender = true; // keep the scroll where the field is, not the top
  requestAnimationFrame(() => {
    if (ask.click) main.querySelector(ask.click)?.click();
    const el = ask.focus ? main.querySelector(ask.focus) : null;
    if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); }
  });
}

/** Redraw the current screen in place (after an edit), keeping the scroll position. */
function redraw() {
  const y = window.scrollY;
  firstRender = true;
  show();
  window.scrollTo(0, y);
}

// Any "Edit" button on a saved item, on any screen, opens the editor for it.
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-edit-item]');
  if (!btn) return;
  e.preventDefault();
  openEditor(btn.dataset.editItem, redraw);
});

// "Keep writing" on a saved handwritten page (the writing card handles its own).
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-ink-edit]');
  if (!btn || e.defaultPrevented) return;
  let saved = false;
  openInk({ pageId: btn.dataset.inkEdit, onSaved: (id) => { saved ||= Boolean(id); if (saved) redraw(); } });
});

// Delete beside a journal entry: tap once to arm, again to delete.
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-delete-entry]');
  if (!btn) return;
  e.preventDefault();
  if (!btn.dataset.armed) {
    btn.dataset.armed = '1';
    btn.textContent = 'Tap again to delete';
    btn.classList.add('armed');
    setTimeout(() => {
      if (!document.contains(btn)) return;
      delete btn.dataset.armed;
      btn.textContent = 'Delete';
      btn.classList.remove('armed');
    }, 4000);
    return;
  }
  deleteEntry(btn.dataset.date, btn.dataset.deleteEntry);
  toast('Entry deleted');
  redraw();
});

// Keep the Morning · Today · Evening bar in step as things are saved.
subscribe(() => {
  const bar = main.querySelector('.flow-bar');
  if (!bar) return;
  const current = { pray: 'morning', carry: 'day', work: 'day', reflect: 'evening' }[currentRoute()];
  if (current) bar.outerHTML = flowBar(current);
});

/** If the app was left open overnight, refresh so "today" is really today. */
function checkNewDay() {
  if (dayKey() !== currentDay && !inkOpen()) { // not while writing by hand
    currentDay = dayKey();
    show();
  }
}

/**
 * Some free hosts (Netlify) add a small badge fixed to the bottom-right
 * corner. When it's present, tag the page so the tab bar can sit above it
 * instead of being covered.
 */
function watchHostBadge() {
  const update = () => document.body.classList.toggle('has-host-badge', Boolean(document.getElementById('nl-badge-frame')));
  update();
  new MutationObserver(update).observe(document.body, { childList: true });
}

/**
 * Entries arrived from another device: redraw the screen, unless you're
 * in the middle of typing (your words are kept and sync on the next save).
 */
function refreshFromCloud() {
  const typing = main.contains(document.activeElement) && document.activeElement.matches('input, textarea, select');
  if (!typing && !inkOpen()) {
    const y = window.scrollY;
    firstRender = true; // redraw quietly: no focus jump
    show();
    window.scrollTo(0, y);
  }
}

seedSampleIfNeeded();
show();
watchHostBadge();
startSync(refreshFromCloud);
scheduleReminder();

window.addEventListener('hashchange', show);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    checkNewDay();
    scheduleReminder();
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) =>
      console.warn('Safe and Seen: offline support unavailable', err));
  });
}
