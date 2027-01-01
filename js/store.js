/**
 * store.js
 * Everything the app remembers lives here, saved to localStorage on this
 * device. If you turn on cloud sync (see sync.js), an encrypted copy is also
 * kept on the app's Netlify site; nothing readable ever leaves the device.
 *
 * Shape of the saved data:
 * {
 *   version: 1,
 *   days: {
 *     "2026-12-04": {
 *       date, prayed, prayedAt,
 *       moments: [{ id, who, text, note, kind (see MOMENT_KINDS; the first choice), kinds? (every choice, newer moments), at }],
 *       work: [{ id, title, context, verse, theme, at }],  // work events and their verse
 *       noticed: [{ id, text, at }],    // "where God showed up" notes
 *       entries: [{ id, title, text, at, changed, kind?, kinds? }],  // free journal writing (title and "How did I show up?" optional)
 *       pages: [{ id, text, entry, filed, at, changed }], // photos of handwritten pages (images live in photos.js);
 *                                          // entry = the journal entry it belongs to, filed = saved (not a draft)
 *       repents: [{ id, at, who, text, drivers: [], led, prayer, status: open|repaired|god,
 *                   repair: { actions: [], text, grace, next, at } | null, changed }],  // Repentance & repair
 *       reflection: { safety, closed, melody },
 *       removed: ["moment-id", ...],   // moments, work events and notes you removed (so sync removes them everywhere)
 *       changed: { prayed, safety, closed, melody },  // when each was last set (for sync)
 *       sample?: true                  // only on the seeded example day
 *     }
 *   },
 *   prayers: [{ id, text, at, answered, answeredAt, answer, changed }],  // prayer requests
 *   prayersRemoved: ["prayer-id", ...],
 *   journey: { start: "2026-12-05", changed },   // the year-long journey (start day)
 *   customKinds: { list: [{ id: 'c-…', label, tone: open|closed, hidden }], changed },  // your own "How did I show up?" choices
 *   lifeEvents: { list: [{ id, name, start, end, kind: ''|work|personal, season: ''|SEASONS key, note, ongoing }], changed },
 *               // seasons and events on the year timeline; trips are kind work/personal, `ongoing` while away
 *   counsel: { words, fruitWords, link, brought: [ids], changed },  // "For counseling" settings
 *   people: ["Grandma", ...],    // custom names added by you
 *   peopleUpdatedAt: 1764...,    // when the names last changed (for sync)
 *   settings: { reminderOn, reminderTime },
 *   seeded: true                 // the sample day has been added once
 * }
 *
 * A day with nothing left in it is kept (it's invisible in the journal) so
 * that what you removed stays removed on your other devices.
 */

import {
  DEFAULT_PEOPLE, OTHER_PERSON, EVENING_PROMPTS, SEASONS, MOMENT_KINDS, DEFAULT_KIND, cleanKinds, momentKinds, registerKinds, CUSTOM_KIND_PREFIX, DRIVERS, REPAIR_ACTIONS, REPAIR_STATUS,
} from './content.js';
import { dayKey, addDays } from './dates.js';

const STORAGE_KEY = 'safe-and-seen:v1';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const FIELDS = ['prayed', ...EVENING_PROMPTS.map((p) => p.key)]; // things with a "changed" time
const listeners = new Set();

/* ---------- creating and loading ---------- */

function blankState() {
  return {
    version: 1,
    days: {},
    prayers: [],
    prayersRemoved: [],
    journey: { start: null, changed: 0 },
    lifeEvents: { list: [], changed: 0 },
    customKinds: { list: [], changed: 0 },
    dwell: { list: [], changed: 0 },
    counsel: blankCounsel(),
    people: [],
    peopleUpdatedAt: 0,
    settings: { reminderOn: false, reminderTime: '06:30' },
    seeded: false,
  };
}

function blankDay(date) {
  return {
    date,
    prayed: false,
    prayedAt: null,
    moments: [],
    work: [],
    noticed: [],
    entries: [],
    pages: [],
    repents: [],
    reflection: Object.fromEntries(EVENING_PROMPTS.map((p) => [p.key, ''])),
    removed: [],
    changed: Object.fromEntries(FIELDS.map((f) => [f, 0])),
  };
}

/** Make sure a day loaded from storage, a backup or the cloud has every field. */
function cleanDay(date, raw = {}) {
  const day = blankDay(date);
  day.prayed = Boolean(raw.prayed);
  day.prayedAt = raw.prayedAt || null;
  day.moments = Array.isArray(raw.moments)
    ? raw.moments
        .filter((m) => m && typeof m.text === 'string')
        .map((m) => ({
          id: String(m.id || uid()),
          who: String(m.who || OTHER_PERSON),
          text: m.text,
          note: typeof m.note === 'string' ? m.note : '',
          kind: MOMENT_KINDS[m.kind] ? m.kind : DEFAULT_KIND,
          // Several choices (added later): only when saved that way, so older moments stay as they were.
          ...(Array.isArray(m.kinds) ? { kinds: momentKinds(m) } : {}),
          at: m.at || new Date(`${date}T12:00:00`).toISOString(),
          changed: Number(m.changed) || 0,
        }))
    : [];
  day.work = Array.isArray(raw.work)
    ? raw.work
        .filter((w) => w && typeof w.title === 'string')
        .map((w) => ({
          id: String(w.id || uid()),
          title: w.title,
          context: typeof w.context === 'string' ? w.context : '',
          verse: String(w.verse || ''),
          theme: String(w.theme || ''),
          at: w.at || new Date(`${date}T12:00:00`).toISOString(),
          changed: Number(w.changed) || 0,
        }))
    : [];
  day.noticed = Array.isArray(raw.noticed)
    ? raw.noticed
        .filter((n) => n && typeof n.text === 'string')
        .map((n) => ({
          id: String(n.id || uid()),
          text: n.text,
          at: n.at || new Date(`${date}T12:00:00`).toISOString(),
          changed: Number(n.changed) || 0,
        }))
    : [];
  day.pages = Array.isArray(raw.pages)
    ? raw.pages
        .filter((p) => p && p.id)
        .map((p) => ({
          id: String(p.id),
          text: typeof p.text === 'string' ? p.text : '',
          entry: typeof p.entry === 'string' ? p.entry : '',
          filed: p.filed !== false, // older photos count as filed
          at: p.at || new Date(`${date}T12:00:00`).toISOString(),
          changed: Number(p.changed) || 0,
        }))
    : [];
  day.repents = Array.isArray(raw.repents)
    ? raw.repents.filter((r) => r && typeof r.text === 'string').map((r) => cleanRepent(date, r))
    : [];
  day.entries = Array.isArray(raw.entries)
    ? raw.entries
        .filter((e) => e && typeof e.text === 'string')
        .map((e) => ({
          id: String(e.id || uid()),
          title: typeof e.title === 'string' ? e.title.slice(0, 120) : '',
          text: e.text,
          at: e.at || new Date(`${date}T12:00:00`).toISOString(),
          changed: Number(e.changed) || 0,
          ...entryKinds(e.kinds),
        }))
    : [];
  for (const { key } of EVENING_PROMPTS) {
    day.reflection[key] = typeof raw.reflection?.[key] === 'string' ? raw.reflection[key] : '';
  }
  day.removed = Array.isArray(raw.removed) ? raw.removed.map(String) : [];
  for (const f of FIELDS) day.changed[f] = Number(raw.changed?.[f]) || 0;
  if (raw.sample) day.sample = true;
  return day;
}

function cleanPrayers(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((p) => p && typeof p.text === 'string')
    .map((p) => ({
      id: String(p.id || uid()),
      text: p.text,
      at: p.at || new Date().toISOString(),
      answered: Boolean(p.answered),
      answeredAt: p.answered ? (p.answeredAt || p.at || null) : null,
      answer: typeof p.answer === 'string' ? p.answer : '',
      changed: Number(p.changed) || 0,
    }));
}

function blankCounsel() {
  return { words: [], fruitWords: [], link: '', brought: [], changed: 0 };
}

function cleanCounsel(raw) {
  const list = (v) => (Array.isArray(v) ? v.map((w) => String(w).trim().toLowerCase()).filter(Boolean) : []);
  return {
    words: list(raw?.words),
    fruitWords: list(raw?.fruitWords),
    link: typeof raw?.link === 'string' && /^https:\/\//.test(raw.link) ? raw.link : '',
    brought: Array.isArray(raw?.brought) ? raw.brought.map(String) : [],
    changed: Number(raw?.changed) || 0,
  };
}

function cleanEvents(raw) {
  const list = Array.isArray(raw?.list) ? raw.list : [];
  return {
    list: list
      .filter((e) => e && typeof e.name === 'string' && e.name.trim() && DATE_PATTERN.test(e.start))
      .map((e) => {
        const end = DATE_PATTERN.test(e.end) && e.end >= e.start ? e.end : e.start;
        const kind = e.kind === 'work' || e.kind === 'personal' ? e.kind : '';
        const season = !kind && Object.hasOwn(SEASONS, e.season) ? e.season : '';
        const note = typeof e.note === 'string' ? e.note.trim().slice(0, 400) : '';
        return { id: String(e.id || uid()), name: e.name.trim().slice(0, 80), start: e.start, end, kind, season, note, ongoing: Boolean(e.ongoing) };
      })
      .sort((a, b) => a.start.localeCompare(b.start)),
    changed: Number(raw?.changed) || 0,
  };
}

/** Staying with a verse for several days: one at a time is active. */
function cleanDwell(raw) {
  const list = Array.isArray(raw?.list) ? raw.list : [];
  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  return {
    list: list
      .filter((d) => d && typeof d.ref === 'string' && d.ref.trim() && DATE_PATTERN.test(d.start))
      .map((d) => {
        const notes = {};
        for (const [k, v] of Object.entries(d.notes || {})) if (/^\d+$/.test(k) && typeof v === 'string' && v.trim()) notes[k] = v.slice(0, 3000);
        return {
          id: String(d.id || uid()), ref: d.ref.trim().slice(0, 60), text: str(d.text, 1500), why: str(d.why, 200),
          start: d.start, length: Math.min(30, Math.max(3, Number(d.length) || 7)), notes,
          learning: str(d.learning, 1500), focus: Boolean(d.focus),
          status: ['active', 'done', 'aside'].includes(d.status) ? d.status : 'active',
          finished: DATE_PATTERN.test(d.finished) ? d.finished : '',
        };
      })
      .sort((a, b) => a.start.localeCompare(b.start)),
    changed: Number(raw?.changed) || 0,
  };
}

function cleanCustomKinds(raw) {
  const list = (Array.isArray(raw?.list) ? raw.list : [])
    .filter((k) => k && typeof k.id === 'string' && k.id.startsWith(CUSTOM_KIND_PREFIX) && typeof k.label === 'string' && k.label.trim())
    .map((k) => ({ id: k.id.slice(0, 60), label: k.label.trim().slice(0, 40), tone: k.tone === 'closed' ? 'closed' : 'open', hidden: Boolean(k.hidden) }));
  return { list, changed: Number(raw?.changed) || 0 };
}

/** Take the newer list of your own choices; known before any moment is read. */
function takeCustomKinds(raw) {
  const theirs = cleanCustomKinds(raw);
  registerKinds(theirs.list); // even an older list: its moments must keep their labels
  if (theirs.changed <= state.customKinds.changed) return false;
  // Keep any of mine the other device hasn't heard of yet.
  const ids = new Set(theirs.list.map((k) => k.id));
  state.customKinds = { list: [...theirs.list, ...state.customKinds.list.filter((k) => !ids.has(k.id))], changed: theirs.changed };
  registerKinds(state.customKinds.list);
  return true;
}

function cleanJourney(raw) {
  const start = typeof raw?.start === 'string' && DATE_PATTERN.test(raw.start) ? raw.start : null;
  return { start, changed: Number(raw?.changed) || 0 };
}

/** Combine prayer lists: all of both (minus removed); for each, the most recently changed copy. */
function mergePrayers(theirs, theirRemoved) {
  const before = JSON.stringify([state.prayers, state.prayersRemoved]);
  const removed = new Set([...state.prayersRemoved, ...theirRemoved]);
  const byId = new Map();
  for (const p of [...state.prayers, ...theirs]) {
    if (removed.has(p.id)) continue;
    const have = byId.get(p.id);
    if (!have || p.changed > have.changed) byId.set(p.id, p);
  }
  state.prayers = [...byId.values()].sort((a, b) => a.at.localeCompare(b.at));
  state.prayersRemoved = [...removed];
  return JSON.stringify([state.prayers, state.prayersRemoved]) !== before;
}

function load() {
  const state = blankState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!saved) return state;
    state.seeded = Boolean(saved.seeded);
    state.people = Array.isArray(saved.people) ? saved.people.map(String) : [];
    state.peopleUpdatedAt = Number(saved.peopleUpdatedAt) || 0;
    state.prayers = cleanPrayers(saved.prayers);
    state.prayersRemoved = Array.isArray(saved.prayersRemoved) ? saved.prayersRemoved.map(String) : [];
    state.journey = cleanJourney(saved.journey);
    state.customKinds = cleanCustomKinds(saved.customKinds);
    registerKinds(state.customKinds.list); // before the days, so their moments keep these choices
    state.lifeEvents = cleanEvents(saved.lifeEvents);
    state.dwell = cleanDwell(saved.dwell);
    state.counsel = cleanCounsel(saved.counsel);
    state.settings = { ...state.settings, ...(saved.settings || {}) };
    for (const [date, raw] of Object.entries(saved.days || {})) {
      if (DATE_PATTERN.test(date)) state.days[date] = cleanDay(date, raw);
    }
  } catch (err) {
    console.warn('Safe and Seen: could not read saved data', err);
  }
  return state;
}

let state = load();

/**
 * Save to the device and tell listeners. `source` says why:
 * "edit" (you changed something), "remote" (merged from the cloud),
 * or "local" (device-only things like settings and the sample day).
 */
function save(source = 'edit') {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Safe and Seen: could not save', err);
  }
  listeners.forEach((fn) => fn(state, source));
}

function uid() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Get a day for editing, creating it if needed. */
function cleanRepent(date, r) {
  const keys = (v, allowed) => (Array.isArray(v) ? v.filter((k) => allowed[k]) : []);
  const rep = r.repair && typeof r.repair === 'object' ? r.repair : null;
  return {
    id: String(r.id || uid()),
    at: r.at || new Date(`${date}T12:00:00`).toISOString(),
    who: typeof r.who === 'string' ? r.who : '',
    text: r.text,
    drivers: keys(r.drivers, DRIVERS),
    led: typeof r.led === 'string' ? r.led : '',
    prayer: typeof r.prayer === 'string' ? r.prayer : '',
    status: REPAIR_STATUS[r.status] ? r.status : 'open',
    repair: rep ? {
      actions: keys(rep.actions, REPAIR_ACTIONS),
      text: typeof rep.text === 'string' ? rep.text : '',
      grace: typeof rep.grace === 'string' ? rep.grace : '',
      next: typeof rep.next === 'string' ? rep.next : '',
      at: rep.at || null,
    } : null,
    changed: Number(r.changed) || 0,
  };
}

function ensureDay(date) {
  if (!state.days[date]) state.days[date] = blankDay(date);
  return state.days[date];
}

/** Combine two lists by id, leaving out removed ids; for each item the most recently changed copy wins. */
function unionLatest(mine, theirs, removed) {
  const mineIds = new Set(mine.map((x) => x.id));
  const byId = new Map();
  for (const x of [...mine, ...theirs]) {
    if (removed.has(x.id)) continue;
    const have = byId.get(x.id);
    if (!have || x.changed > have.changed) byId.set(x.id, x);
  }
  const added = theirs.filter((x) => !mineIds.has(x.id) && !removed.has(x.id)).length;
  return { list: [...byId.values()].sort((a, b) => a.at.localeCompare(b.at)), added };
}

/**
 * Combine another copy of a day into `mine` without losing anything:
 * moments, work events and notes from both (minus any removed on either side), and for "prayed"
 * and each evening answer, whichever was set most recently.
 * Copies from before sync existed have no times; their answers are combined.
 * Returns { changed, added } (added = new moments).
 */
function mergeDay(mine, theirs) {
  const before = JSON.stringify(mine);
  const removed = new Set([...mine.removed, ...theirs.removed]);
  // Editable lists: the most recently changed copy of each wins.
  const moments = unionLatest(mine.moments, theirs.moments, removed);
  const work = unionLatest(mine.work, theirs.work, removed);
  const noticed = unionLatest(mine.noticed, theirs.noticed, removed);
  mine.moments = moments.list;
  mine.work = work.list;
  const entries = unionLatest(mine.entries, theirs.entries, removed);
  const pages = unionLatest(mine.pages, theirs.pages, removed);
  const repents = unionLatest(mine.repents, theirs.repents, removed);
  mine.pages = pages.list;
  mine.repents = repents.list;
  mine.noticed = noticed.list;
  mine.entries = entries.list;
  mine.removed = [...removed];
  const added = moments.added + work.added + noticed.added + entries.added + pages.added + repents.added;

  const mp = mine.changed.prayed;
  const tp = theirs.changed.prayed;
  if (tp > mp || (tp === 0 && mp === 0 && theirs.prayed && !mine.prayed)) {
    mine.prayed = theirs.prayed;
    mine.prayedAt = theirs.prayedAt;
    mine.changed.prayed = Math.max(mp, tp);
  }

  for (const { key } of EVENING_PROMPTS) {
    const mt = mine.changed[key];
    const tt = theirs.changed[key];
    if (tt > mt) {
      mine.reflection[key] = theirs.reflection[key];
      mine.changed[key] = tt;
    } else if (tt === 0 && mt === 0) {
      const a = mine.reflection[key].trim();
      const b = theirs.reflection[key].trim();
      if (b && !a.includes(b)) mine.reflection[key] = a ? `${a}\n\n${b}` : b;
    }
  }
  return { changed: JSON.stringify(mine) !== before, added };
}

/* ---------- reading ---------- */

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getSettings() {
  return state.settings;
}

/** A read-only view of a day (an empty one if nothing is saved yet). */
export function getDay(date) {
  return state.days[date] || blankDay(date);
}

export function hasContent(day) {
  return day.prayed || day.moments.length > 0 || day.work.length > 0 || day.noticed.length > 0 || day.entries.some((e) => e.text.trim()) || day.pages.length > 0 || day.repents.length > 0 || Object.values(day.reflection).some((v) => v.trim());
}

/** All days with something in them, newest first. */
export function listDays() {
  return Object.values(state.days)
    .filter(hasContent)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** People chips in display order: Wife, Boys, Family, Team, Friends, Church, custom names…, Other. */
export function allPeople() {
  // Skip a custom name that is now built in (e.g. someone added "Friends" before it was a chip).
  const builtIn = [...DEFAULT_PEOPLE, OTHER_PERSON].map((p) => p.toLowerCase());
  const custom = state.people.filter((p) => !builtIn.includes(p.toLowerCase()));
  return [...DEFAULT_PEOPLE, ...custom, OTHER_PERSON];
}

export function customPeople() {
  const builtIn = [...DEFAULT_PEOPLE, OTHER_PERSON].map((p) => p.toLowerCase());
  return state.people.filter((p) => !builtIn.includes(p.toLowerCase()));
}

/** Everyone who appears in at least one moment (for the journal filter). */
export function peopleInJournal() {
  const names = new Set();
  for (const day of Object.values(state.days)) day.moments.forEach((m) => names.add(m.who));
  return allPeople()
    .filter((p) => names.has(p))
    .concat([...names].filter((n) => !allPeople().includes(n)).sort());
}

/**
 * Gentle prayer rhythm. The sample day is never counted.
 * streak: consecutive mornings ending today (or yesterday, if today is not
 * prayed yet — a day isn't "missed" until it's over).
 */
export function prayerRhythm(today = dayKey()) {
  const prayed = (key) => Boolean(state.days[key]?.prayed && !state.days[key]?.sample);
  const total = Object.keys(state.days).filter(prayed).length;
  const prayedToday = prayed(today);
  let streak = 0;
  let cursor = prayedToday ? today : addDays(today, -1);
  while (prayed(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return { prayedToday, streak, total };
}

export function hasSample() {
  return Object.values(state.days).some((d) => d.sample);
}

/* ---------- changing ---------- */

export function setPrayed(date, prayed) {
  const day = ensureDay(date);
  day.prayed = prayed;
  day.prayedAt = prayed ? new Date().toISOString() : null;
  day.changed.prayed = Date.now();
  save();
}

/* ---------- your own "How did I show up?" choices ---------- */

/** Add a choice (or bring back a removed one with the same name). Returns its key. */
export function addCustomKind(label, tone = 'open') {
  const name = String(label || '').trim().slice(0, 40);
  if (!name) return null;
  const same = Object.entries(MOMENT_KINDS).find(([, k]) => k.label.toLowerCase() === name.toLowerCase() && k.tone !== 'grace');
  if (same && !MOMENT_KINDS[same[0]].hidden) return same[0];
  const id = same ? same[0] : `${CUSTOM_KIND_PREFIX}${uid()}`;
  const item = { id, label: same ? MOMENT_KINDS[id].label : name, tone: tone === 'closed' ? 'closed' : 'open', hidden: false };
  state.customKinds = { list: [...state.customKinds.list.filter((k) => k.id !== id), item], changed: Date.now() };
  registerKinds(state.customKinds.list);
  save();
  return id;
}

/** Your own choices still shown as chips. */
export function listCustomKinds() {
  return state.customKinds.list.filter((k) => !k.hidden);
}

/** Hide a choice's chip. Past moments keep it, and it still counts in Your year. */
export function removeCustomKind(id) {
  state.customKinds = { list: state.customKinds.list.map((k) => (k.id === id ? { ...k, hidden: true } : k)), changed: Date.now() };
  registerKinds(state.customKinds.list);
  save();
}

export function addMoment(date, { who, text, kind, kinds, note = '' }) {
  const chosen = cleanKinds(kinds || [kind]);
  ensureDay(date).moments.push({
    id: uid(),
    who,
    text: text.trim(),
    note: note.trim(),
    kind: chosen[0], // the first choice, read by older versions of the app
    kinds: chosen,
    at: new Date().toISOString(),
    changed: Date.now(),
  });
  save();
}

/** Change a saved moment: { who, text, note, kind or kinds }. */
export function updateMoment(date, id, patch) {
  const m = state.days[date]?.moments.find((x) => x.id === id);
  if (!m) return;
  if (typeof patch.who === 'string' && patch.who) m.who = patch.who;
  if (typeof patch.text === 'string' && patch.text.trim()) m.text = patch.text.trim();
  if (typeof patch.note === 'string') m.note = patch.note.trim();
  if (Array.isArray(patch.kinds)) {
    const chosen = cleanKinds(patch.kinds, m.kind);
    m.kind = chosen[0];
    m.kinds = chosen;
  } else if (MOMENT_KINDS[patch.kind]) {
    m.kind = patch.kind;
    if (m.kinds) m.kinds = [patch.kind];
  }
  m.changed = Date.now();
  save();
}

/** Find any saved item by id: { type, date, item } or null. */
export function findItem(id) {
  for (const day of Object.values(state.days)) {
    for (const type of ['moments', 'work', 'noticed', 'entries', 'pages', 'repents']) {
      const item = day[type].find((x) => x.id === id);
      if (item) return { type, date: day.date, item };
    }
  }
  return null;
}

export function removeMoment(date, id) {
  const day = state.days[date];
  if (!day) return;
  day.moments = day.moments.filter((m) => m.id !== id);
  if (!day.removed.includes(id)) day.removed.push(id);
  save();
}

/** Add a work event with the verse chosen for it. Returns the new event. */
export function addWork(date, { title, context, verse, theme, id }) {
  const event = {
    id: id || uid(),
    title: title.trim(),
    context: (context || '').trim(),
    verse,
    theme,
    at: new Date().toISOString(),
    changed: Date.now(),
  };
  ensureDay(date).work.push(event);
  save();
  return event;
}

/** Swap the verse on a work event ("Show another verse"). */
export function setWorkVerse(date, id, verse) {
  const event = state.days[date]?.work.find((w) => w.id === id);
  if (!event || event.verse === verse) return;
  event.verse = verse;
  event.changed = Date.now();
  save();
}

/** Change a saved work event's title or context (its verse stays). */
export function updateWork(date, id, { title, context }) {
  const event = state.days[date]?.work.find((w) => w.id === id);
  if (!event) return;
  if (typeof title === 'string' && title.trim()) event.title = title.trim();
  if (typeof context === 'string') event.context = context.trim();
  event.changed = Date.now();
  save();
}

export function removeWork(date, id) {
  const day = state.days[date];
  if (!day) return;
  day.work = day.work.filter((w) => w.id !== id);
  if (!day.removed.includes(id)) day.removed.push(id);
  save();
}

/* ---------- prayer requests ---------- */

/** Prayer requests: still praying first (newest first), then answered (most recent first). */
export function listPrayers() {
  const open = state.prayers.filter((p) => !p.answered).sort((a, b) => b.at.localeCompare(a.at));
  const answered = state.prayers.filter((p) => p.answered).sort((a, b) => b.answeredAt.localeCompare(a.answeredAt));
  return { open, answered };
}

export function addPrayer(text) {
  const prayer = {
    id: uid(), text: text.trim(), at: new Date().toISOString(),
    answered: false, answeredAt: null, answer: '', changed: Date.now(),
  };
  state.prayers.push(prayer);
  save();
  return prayer;
}

/** Mark a prayer answered (with how, if you like), or back to still praying. */
export function answerPrayer(id, answered, answer = '') {
  const p = state.prayers.find((x) => x.id === id);
  if (!p) return;
  p.answered = answered;
  p.answeredAt = answered ? new Date().toISOString() : null;
  p.answer = answered ? answer.trim() : '';
  p.changed = Date.now();
  save();
}

export function removePrayer(id) {
  state.prayers = state.prayers.filter((p) => p.id !== id);
  if (!state.prayersRemoved.includes(id)) state.prayersRemoved.push(id);
  save();
}

/* ---------- life events (for the year timeline) ---------- */

/** Seasons and events; a trip still going runs to today. */
export function listLifeEvents() {
  const today = dayKey();
  return state.lifeEvents.list.map((e) => (e.ongoing ? { ...e, end: today > e.start ? today : e.start } : e));
}

export function addLifeEvent({ name, start, end, kind = '', season = '', note = '', ongoing = false }) {
  const e = { id: uid(), name, start, end: ongoing ? start : end, kind, season, note, ongoing: Boolean(ongoing && !kind) };
  state.lifeEvents = cleanEvents({ list: [...state.lifeEvents.list, e], changed: Date.now() });
  save();
}

/** Seasons (grief, waiting...) you're in today, oldest first. */
export function currentSeasons(today = dayKey()) {
  return listLifeEvents().filter((e) => e.season && e.start <= today && e.end >= today);
}

export const TRIP_NAMES = { work: 'Work trip', personal: 'Personal trip' };

/** The trip you're on now, or null. */
export function currentTrip() {
  return listLifeEvents().find((e) => e.ongoing && e.kind) || null;
}

/**
 * Where am I today: 'home', 'work' or 'personal'. Starting a trip begins a
 * season today; coming home ends it (yesterday if it began before today,
 * since you're home now). Switching kind ends one trip and starts the other.
 */
export function setWhere(where) {
  const today = dayKey();
  const yesterday = addDays(today, -1);
  const trip = state.lifeEvents.list.find((e) => e.ongoing && e.kind);
  if (trip?.kind === where) return;
  let list = state.lifeEvents.list;
  if (trip) {
    const end = trip.start < today ? yesterday : today;
    // A trip begun and ended on the same day (a mis-tap) is simply removed.
    list = trip.start === today && where !== 'home'
      ? list.filter((e) => e.id !== trip.id)
      : list.map((e) => (e.id === trip.id ? { ...e, ongoing: false, end } : e));
  }
  if (where === 'work' || where === 'personal') {
    list = [...list, { id: uid(), name: TRIP_NAMES[where], start: today, end: today, kind: where, ongoing: true }];
  }
  state.lifeEvents = cleanEvents({ list, changed: Date.now() });
  save();
}

/** Which days were on a trip: Map of day key -> 'work' | 'personal'. */
export function tripDays() {
  const out = new Map();
  for (const e of listLifeEvents()) {
    if (!e.kind) continue;
    for (let d = e.start; d <= e.end; d = addDays(d, 1)) out.set(d, e.kind);
  }
  return out;
}

/** Change a season or event: { name, start, end, kind, season, note, ongoing }. */
export function updateLifeEvent(id, patch) {
  state.lifeEvents = cleanEvents({
    list: state.lifeEvents.list.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    changed: Date.now(),
  });
  save();
}

export function removeLifeEvent(id) {
  state.lifeEvents = cleanEvents({ list: state.lifeEvents.list.filter((e) => e.id !== id), changed: Date.now() });
  save();
}

/* ---------- staying with a verse ---------- */

export function listDwell() {
  return state.dwell.list;
}

/** The verse you're staying with now, or null. */
export function activeDwell() {
  return state.dwell.list.find((d) => d.status === 'active') || null;
}

/** Learnings you chose to hold as a growth focus. */
export function growthFocus() {
  return state.dwell.list.filter((d) => d.focus && d.learning.trim());
}

function changeDwell(fn) {
  state.dwell = cleanDwell({ list: fn(state.dwell.list), changed: Date.now() });
  save();
}

/** Start staying with a verse. One at a time: any other in progress is set aside (kept, with its notes). */
export function startDwell({ ref, text, why = '', length = 7 }) {
  const id = uid();
  changeDwell((list) => [
    ...list.map((d) => (d.status === 'active' ? { ...d, status: 'aside' } : d)),
    { id, ref, text, why, length, start: dayKey(), notes: {}, status: 'active' },
  ]);
  return id;
}

/** Pick a set-aside verse back up. */
export function resumeDwell(id) {
  changeDwell((list) => list.map((d) => (d.id === id ? { ...d, status: 'active' }
    : d.status === 'active' ? { ...d, status: 'aside' } : d)));
}

export function setDwellNote(id, step, text) {
  changeDwell((list) => list.map((d) => (d.id === id ? { ...d, notes: { ...d.notes, [step]: text } } : d)));
}

export function updateDwell(id, patch) {
  changeDwell((list) => list.map((d) => (d.id === id ? { ...d, ...patch } : d)));
}

export function finishDwell(id, { learning, focus }) {
  changeDwell((list) => list.map((d) => (d.id === id ? { ...d, learning, focus, status: 'done', finished: dayKey() } : d)));
}

export function removeDwell(id) {
  changeDwell((list) => list.filter((d) => d.id !== id));
}

/* ---------- the year journey ---------- */

/** All real (non-sample) days, oldest first. */
export function realDays() {
  return Object.values(state.days)
    .filter((d) => !d.sample && hasContent(d))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * The journey's first day: the one you set, else your first entry, else today.
 * `set` says whether you've chosen it.
 */
export function getJourney() {
  if (state.journey.start) return { start: state.journey.start, set: true };
  const firstDay = realDays()[0]?.date;
  const firstPrayer = state.prayers.map((p) => dayKey(new Date(p.at))).sort()[0];
  const first = [firstDay, firstPrayer].filter(Boolean).sort()[0];
  return { start: first || dayKey(), set: false };
}

export function setJourneyStart(date) {
  if (!DATE_PATTERN.test(date)) return;
  state.journey = { start: date, changed: Date.now() };
  save();
}

/* ---------- journal writing ---------- */

/**
 * "How did I show up?" on a journal entry is optional: none chosen keeps no
 * fields. Chosen, it's stored the way moments store it (kind = the first).
 */
function entryKinds(list) {
  if (!Array.isArray(list) || !list.length) return {};
  const kinds = cleanKinds(list.filter((k) => k !== 'prayedfor'));
  return { kind: kinds[0], kinds };
}

/** Start a journal entry. Returns it (keep its id to update it as you write). */
export function addEntry(date, text, title = '', kinds = []) {
  const entry = { id: uid(), title: title.slice(0, 120), text, at: new Date().toISOString(), changed: Date.now(), ...entryKinds(kinds) };
  ensureDay(date).entries.push(entry);
  save();
  return entry;
}

/** `kinds` left out keeps the entry's choices; [] clears them. */
export function updateEntry(date, id, text, title, kinds) {
  const entry = state.days[date]?.entries.find((e) => e.id === id);
  if (!entry) return;
  const nextTitle = title === undefined ? entry.title : title.slice(0, 120);
  const nextKinds = kinds === undefined ? entryKinds(entry.kinds) : entryKinds(kinds);
  const sameKinds = (entry.kinds || []).join() === (nextKinds.kinds || []).join();
  if (entry.text === text && entry.title === nextTitle && sameKinds) return;
  entry.text = text;
  entry.title = nextTitle;
  delete entry.kind;
  delete entry.kinds;
  Object.assign(entry, nextKinds);
  entry.changed = Date.now();
  save();
}

export function removeEntry(date, id) {
  const day = state.days[date];
  if (!day) return;
  day.entries = day.entries.filter((e) => e.id !== id);
  if (!day.removed.includes(id)) day.removed.push(id);
  save();
}

/* ---------- Repentance & repair ---------- */

/** Log a time I went my own way. Returns the entry. */
export function addRepent(date, { who = '', text, drivers = [], led = '', prayer = '' }) {
  const entry = cleanRepent(date, {
    id: uid(), at: new Date().toISOString(), who, text: text.trim(), drivers, led: led.trim(), prayer: prayer.trim(),
    status: 'open', repair: null, changed: Date.now(),
  });
  ensureDay(date).repents.push(entry);
  save();
  return entry;
}

/** Change what was logged (who, text, drivers, led, prayer). */
export function updateRepent(date, id, patch) {
  const entry = state.days[date]?.repents.find((r) => r.id === id);
  if (!entry) return;
  Object.assign(entry, cleanRepent(date, { ...entry, ...patch }), { changed: Date.now() });
  save();
}

/** Record how I made it right (or that it's left with God, or still open). */
export function setRepair(date, id, { actions = [], text = '', grace = '', next = '', status = 'repaired' }) {
  const entry = state.days[date]?.repents.find((r) => r.id === id);
  if (!entry) return;
  const at = status === 'open' ? entry.repair?.at || null : entry.repair?.at || new Date().toISOString();
  Object.assign(entry, cleanRepent(date, {
    ...entry, status, repair: { actions, text: text.trim(), grace: grace.trim(), next: next.trim(), at },
  }), { changed: Date.now() });
  save();
}

export function removeRepent(date, id) {
  const day = state.days[date];
  if (!day) return;
  day.repents = day.repents.filter((r) => r.id !== id);
  if (!day.removed.includes(id)) day.removed.push(id);
  save();
}

/** Every Repentance & repair entry with its date, newest first (sample day left out). */
export function listRepents() {
  const out = [];
  for (const day of Object.values(state.days)) {
    if (day.sample) continue;
    for (const r of day.repents) out.push({ ...r, date: day.date });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

/* ---------- photos of handwritten pages ---------- */

/** Record a page photo (the image itself is saved by photos.js under the same id). */
export function addPage(date, id, entry = '') {
  const page = { id, text: '', entry, filed: false, at: new Date().toISOString(), changed: Date.now() };
  ensureDay(date).pages.push(page);
  save();
  return page;
}

/** What the page says (typed or pasted), used for search and threads. */
export function setPageText(date, id, text) {
  const page = state.days[date]?.pages.find((p) => p.id === id);
  if (!page || page.text === text) return;
  page.text = text;
  page.changed = Date.now();
  save();
}

/** Tie a page to an entry and/or mark it filed. */
export function setPage(date, id, { entry, filed }) {
  const page = state.days[date]?.pages.find((p) => p.id === id);
  if (!page) return;
  if (entry !== undefined) page.entry = entry;
  if (filed !== undefined) page.filed = filed;
  page.changed = Date.now();
  save();
}

export function removePage(date, id) {
  const day = state.days[date];
  if (!day) return;
  day.pages = day.pages.filter((p) => p.id !== id);
  if (!day.removed.includes(id)) day.removed.push(id);
  save();
}

/** Swap in a newer picture of the same page (after writing more on it), keeping its words, time and entry. */
export function replacePage(date, oldId, id) {
  const day = state.days[date];
  const old = day?.pages.find((p) => p.id === oldId);
  if (!old) return;
  day.pages = day.pages.map((p) => (p === old ? { ...old, id, changed: Date.now() } : p));
  if (!day.removed.includes(oldId)) day.removed.push(oldId);
  save();
}

/** Entries with something in them: typed words, or handwritten pages that belong to them. */
export function writtenEntries(day) {
  return day.entries.filter((e) => e.text.trim() || day.pages.some((p) => p.entry === e.id));
}

/** Ids of every page photo still in the journal (for syncing images). */
export function allPageIds() {
  return Object.values(state.days).flatMap((d) => d.pages.map((p) => p.id));
}

/** Ids removed anywhere (so their images can be deleted too). */
export function removedIds() {
  return new Set(Object.values(state.days).flatMap((d) => d.removed));
}

/* ---------- for counseling ---------- */

export function getCounsel() {
  return state.counsel;
}

export function updateCounsel(patch) {
  state.counsel = { ...state.counsel, ...patch, changed: Date.now() };
  save();
}

/** Mark an entry as brought to counseling (or not). */
export function setBrought(id, brought) {
  const set = new Set(state.counsel.brought);
  if (brought) set.add(id); else set.delete(id);
  updateCounsel({ brought: [...set] });
}

/* ---------- where God showed up ---------- */

/** Note where God showed up. */
export function addNoticed(date, text) {
  const note = { id: uid(), text: text.trim(), at: new Date().toISOString(), changed: Date.now() };
  ensureDay(date).noticed.push(note);
  save();
  return note;
}

export function updateNoticed(date, id, text) {
  const note = state.days[date]?.noticed.find((n) => n.id === id);
  if (!note || !text.trim()) return;
  note.text = text.trim();
  note.changed = Date.now();
  save();
}

export function removeNoticed(date, id) {
  const day = state.days[date];
  if (!day) return;
  day.noticed = day.noticed.filter((n) => n.id !== id);
  if (!day.removed.includes(id)) day.removed.push(id);
  save();
}

/** Recent "God showed up" notes, newest first, as [{ date, ...note }]. */
export function listNoticed(limit = Infinity) {
  const all = [];
  for (const day of Object.values(state.days)) for (const n of day.noticed) all.push({ date: day.date, ...n });
  return all.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

/** Recent work events, newest first, as [{ date, ...event }]. */
export function listWork(limit = Infinity) {
  const all = [];
  for (const day of Object.values(state.days)) for (const w of day.work) all.push({ date: day.date, ...w });
  return all.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

export function newId() {
  return uid();
}

export function setReflection(date, field, value) {
  // Unchanged text isn't an edit (and mustn't beat newer writing synced from another device).
  if ((state.days[date]?.reflection[field] ?? '') === value) return;
  const day = ensureDay(date);
  day.reflection[field] = value;
  day.changed[field] = Date.now();
  save();
}

/** Add a custom person. Returns the name used, or null if blank. */
export function addPerson(name) {
  const clean = name.trim().replace(/\s+/g, ' ').slice(0, 30);
  if (!clean) return null;
  const existing = allPeople().find((p) => p.toLowerCase() === clean.toLowerCase());
  if (existing) return existing;
  state.people.push(clean);
  state.peopleUpdatedAt = Date.now();
  save();
  return clean;
}

/** Remove a custom chip. Past moments keep the name. */
export function removePerson(name) {
  state.people = state.people.filter((p) => p !== name);
  state.peopleUpdatedAt = Date.now();
  save();
}

export function updateSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  save('local');
}

/* ---------- sample data ---------- */

/** On first run, add one example day (yesterday) so the app isn't empty. */
export function seedSampleIfNeeded() {
  if (state.seeded) return;
  const date = addDays(dayKey(), -1);
  const at = (time) => new Date(`${date}T${time}`).toISOString();
  if (!state.days[date]) {
    state.days[date] = cleanDay(date, {
      sample: true,
      prayed: true,
      prayedAt: at('06:45:00'),
      moments: [
        { who: 'Wife', kind: 'space', at: at('07:30:00'),
          text: 'Let her finish the whole story about her week before I said anything.' },
        { who: 'Team', kind: 'space', at: at('11:15:00'),
          text: 'Asked a teammate how they were really doing, and waited for the answer.' },
        { who: 'Team', kind: 'guarded', at: at('15:00:00'),
          text: 'Jumped to a fix in a 1:1 before I understood the problem.' },
        { who: 'Boys', kind: 'guarded', at: at('20:10:00'),
          text: 'Got short with them at bedtime when they kept getting up.' },
      ],
      reflection: {
        safety: 'The walk with the boys after dinner. No phone, just questions, and they kept talking.',
        closed: 'The 1:1 this afternoon. I heard the first sentence and started solving.',
        melody: 'My wife lights up when she talks about the garden. I want to ask her more about it.',
      },
    });
  }
  state.seeded = true;
  save('local');
}

export function clearSample() {
  for (const [date, day] of Object.entries(state.days)) if (day.sample) delete state.days[date];
  save('local');
}

/* ---------- backup ---------- */

/** Everything, as pretty JSON. */
export function exportJSON() {
  return JSON.stringify(
    { app: 'safe-and-seen', exportedAt: new Date().toISOString(), version: 1,
      people: state.people, days: state.days,
      prayers: state.prayers, prayersRemoved: state.prayersRemoved, journey: state.journey,
      counsel: state.counsel, lifeEvents: state.lifeEvents, dwell: state.dwell, customKinds: state.customKinds },
    null,
    2,
  );
}

/**
 * Merge a JSON backup into what is already here. Nothing here is lost:
 * moments are combined, and answers are combined or the newest kept.
 * Returns { days, moments } counts of what was added.
 */
export function importJSON(text) {
  const data = JSON.parse(text); // throws on bad JSON; the caller shows a message
  if (!data || typeof data.days !== 'object') {
    throw new Error('This doesn’t look like a Safe and Seen backup (no “days” found).');
  }
  let newDays = 0;
  let newMoments = 0;
  takeCustomKinds(data.customKinds);
  for (const [date, raw] of Object.entries(data.days)) {
    if (!DATE_PATTERN.test(date)) continue;
    const incoming = cleanDay(date, raw);
    const current = state.days[date];
    if (!current) {
      state.days[date] = incoming;
      if (hasContent(incoming)) newDays += 1;
      newMoments += incoming.moments.length;
      continue;
    }
    newMoments += mergeDay(current, incoming).added;
    if (!incoming.sample) delete current.sample;
  }
  if (Array.isArray(data.people)) {
    for (const name of data.people) {
      if (!allPeople().some((p) => p.toLowerCase() === String(name).toLowerCase())) {
        state.people.push(String(name));
        state.peopleUpdatedAt = Date.now();
      }
    }
  }
  if (Array.isArray(data.prayers)) {
    const had = state.prayers.length;
    mergePrayers(cleanPrayers(data.prayers), Array.isArray(data.prayersRemoved) ? data.prayersRemoved.map(String) : []);
    newMoments += Math.max(0, state.prayers.length - had);
  }
  const theirJourney = cleanJourney(data.journey);
  if (theirJourney.changed > state.journey.changed) state.journey = theirJourney;
  const theirCounsel = cleanCounsel(data.counsel);
  if (theirCounsel.changed > state.counsel.changed) state.counsel = theirCounsel;
  const theirEvents = cleanEvents(data.lifeEvents);
  if (theirEvents.changed > state.lifeEvents.changed) state.lifeEvents = theirEvents;
  const theirDwell = cleanDwell(data.dwell);
  if (theirDwell.changed > state.dwell.changed) state.dwell = theirDwell;
  state.seeded = true;
  save();
  return { days: newDays, moments: newMoments };
}

/* ---------- cloud sync ---------- */

/**
 * What gets synced: your real days (never the sample day) and your custom
 * names. Device settings like the reminder time stay on each device.
 */
export function syncSnapshot() {
  const days = {};
  for (const [date, day] of Object.entries(state.days)) if (!day.sample) days[date] = day;
  return {
    v: 1, days, people: [...state.people], peopleUpdatedAt: state.peopleUpdatedAt,
    prayers: state.prayers, prayersRemoved: state.prayersRemoved, journey: state.journey,
    counsel: state.counsel, lifeEvents: state.lifeEvents, dwell: state.dwell, customKinds: state.customKinds,
  };
}

/**
 * Fold a copy from the cloud into this device (see mergeDay).
 * Returns true if anything here changed.
 */
export function mergeSnapshot(remote) {
  if (!remote || typeof remote.days !== 'object') return false;
  let changed = takeCustomKinds(remote.customKinds);

  for (const [date, raw] of Object.entries(remote.days)) {
    if (!DATE_PATTERN.test(date)) continue;
    const theirs = cleanDay(date, raw);
    delete theirs.sample;
    const mine = state.days[date];
    if (!mine || mine.sample) {
      state.days[date] = theirs; // also replaces a sample day on the same date
      changed = true;
    } else if (mergeDay(mine, theirs).changed) {
      changed = true;
    }
  }

  const remotePeopleTs = Number(remote.peopleUpdatedAt) || 0;
  if (remotePeopleTs > state.peopleUpdatedAt && Array.isArray(remote.people)) {
    state.people = remote.people.map(String);
    state.peopleUpdatedAt = remotePeopleTs;
    changed = true;
  }

  if (mergePrayers(cleanPrayers(remote.prayers), Array.isArray(remote.prayersRemoved) ? remote.prayersRemoved.map(String) : [])) {
    changed = true;
  }
  const theirJourney = cleanJourney(remote.journey);
  if (theirJourney.changed > state.journey.changed) {
    state.journey = theirJourney;
    changed = true;
  }
  const theirCounsel = cleanCounsel(remote.counsel);
  if (theirCounsel.changed > state.counsel.changed) {
    state.counsel = theirCounsel;
    changed = true;
  }
  const theirEvents = cleanEvents(remote.lifeEvents);
  if (theirEvents.changed > state.lifeEvents.changed) {
    state.lifeEvents = theirEvents;
    changed = true;
  }
  const theirDwell = cleanDwell(remote.dwell);
  if (theirDwell.changed > state.dwell.changed) {
    state.dwell = theirDwell;
    changed = true;
  }

  if (changed) save('remote');
  return changed;
}
