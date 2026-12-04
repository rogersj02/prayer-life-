/**
 * store.js
 * Everything the app remembers lives here, saved to localStorage on this
 * device only. Nothing is ever sent anywhere.
 *
 * Shape of the saved data:
 * {
 *   version: 1,
 *   days: {
 *     "2026-12-04": {
 *       date, prayed, prayedAt,
 *       moments: [{ id, who, text, kind: "space" | "guarded", at }],
 *       reflection: { safety, closed, melody },
 *       sample?: true            // only on the seeded example day
 *     }
 *   },
 *   people: ["Grandma", ...],    // custom names added by you
 *   settings: { reminderOn, reminderTime },
 *   seeded: true                 // the sample day has been added once
 * }
 */

import { DEFAULT_PEOPLE, OTHER_PERSON, EVENING_PROMPTS } from './content.js';
import { dayKey, addDays } from './dates.js';

const STORAGE_KEY = 'safe-and-seen:v1';
const listeners = new Set();

/* ---------- creating and loading ---------- */

function blankState() {
  return {
    version: 1,
    days: {},
    people: [],
    settings: { reminderOn: false, reminderTime: '06:30' },
    seeded: false,
  };
}

function blankReflection() {
  return Object.fromEntries(EVENING_PROMPTS.map((p) => [p.key, '']));
}

function blankDay(date) {
  return { date, prayed: false, prayedAt: null, moments: [], reflection: blankReflection() };
}

/** Make sure a day loaded from storage or an import has every field. */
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
          kind: m.kind === 'guarded' ? 'guarded' : 'space',
          at: m.at || new Date(`${date}T12:00:00`).toISOString(),
        }))
    : [];
  for (const { key } of EVENING_PROMPTS) {
    day.reflection[key] = typeof raw.reflection?.[key] === 'string' ? raw.reflection[key] : '';
  }
  if (raw.sample) day.sample = true;
  return day;
}

function load() {
  const state = blankState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!saved) return state;
    state.seeded = Boolean(saved.seeded);
    state.people = Array.isArray(saved.people) ? saved.people.map(String) : [];
    state.settings = { ...state.settings, ...(saved.settings || {}) };
    for (const [date, raw] of Object.entries(saved.days || {})) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) state.days[date] = cleanDay(date, raw);
    }
  } catch (err) {
    console.warn('Safe and Seen: could not read saved data', err);
  }
  return state;
}

let state = load();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Safe and Seen: could not save', err);
  }
  listeners.forEach((fn) => fn(state));
}

function uid() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Get a day for editing, creating it if needed. */
function ensureDay(date) {
  if (!state.days[date]) state.days[date] = blankDay(date);
  return state.days[date];
}

/** Remove a day if nothing is left in it, to keep the journal tidy. */
function pruneDay(date) {
  const day = state.days[date];
  if (day && !hasContent(day)) delete state.days[date];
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
  return day.prayed || day.moments.length > 0 || Object.values(day.reflection).some((v) => v.trim());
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
  pruneDay(date);
  save();
}

export function addMoment(date, { who, text, kind }) {
  ensureDay(date).moments.push({
    id: uid(),
    who,
    text: text.trim(),
    kind: kind === 'guarded' ? 'guarded' : 'space',
    at: new Date().toISOString(),
  });
  save();
}

export function removeMoment(date, id) {
  const day = state.days[date];
  if (!day) return;
  day.moments = day.moments.filter((m) => m.id !== id);
  pruneDay(date);
  save();
}

export function setReflection(date, field, value) {
  ensureDay(date).reflection[field] = value;
  pruneDay(date);
  save();
}

/** Add a custom person. Returns the name used, or null if blank. */
export function addPerson(name) {
  const clean = name.trim().replace(/\s+/g, ' ').slice(0, 30);
  if (!clean) return null;
  const existing = allPeople().find((p) => p.toLowerCase() === clean.toLowerCase());
  if (existing) return existing;
  state.people.push(clean);
  save();
  return clean;
}

/** Remove a custom chip. Past moments keep the name. */
export function removePerson(name) {
  state.people = state.people.filter((p) => p !== name);
  save();
}

export function updateSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  save();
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
  save();
}

export function clearSample() {
  for (const [date, day] of Object.entries(state.days)) if (day.sample) delete state.days[date];
  save();
}

/* ---------- backup ---------- */

/** Everything, as pretty JSON. */
export function exportJSON() {
  return JSON.stringify(
    { app: 'safe-and-seen', exportedAt: new Date().toISOString(), version: 1,
      people: state.people, days: state.days },
    null,
    2,
  );
}

/**
 * Merge a JSON backup into what is already here. Nothing is deleted:
 * moments are combined by id, and if both copies of a reflection have
 * different text, both are kept.
 * Returns { days, moments } counts of what was added.
 */
export function importJSON(text) {
  const data = JSON.parse(text); // throws on bad JSON; the caller shows a message
  if (!data || typeof data.days !== 'object') {
    throw new Error('This doesn’t look like a Safe and Seen backup (no “days” found).');
  }
  let newDays = 0;
  let newMoments = 0;
  for (const [date, raw] of Object.entries(data.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const incoming = cleanDay(date, raw);
    const current = state.days[date];
    if (!current) {
      state.days[date] = incoming;
      newDays += 1;
      newMoments += incoming.moments.length;
      continue;
    }
    if (incoming.prayed && !current.prayed) {
      current.prayed = true;
      current.prayedAt = incoming.prayedAt;
    }
    const ids = new Set(current.moments.map((m) => m.id));
    for (const m of incoming.moments) {
      if (!ids.has(m.id)) {
        current.moments.push(m);
        newMoments += 1;
      }
    }
    current.moments.sort((a, b) => a.at.localeCompare(b.at));
    for (const { key } of EVENING_PROMPTS) {
      const mine = current.reflection[key].trim();
      const theirs = incoming.reflection[key].trim();
      if (!theirs || mine.includes(theirs)) continue;
      current.reflection[key] = mine ? `${mine}\n\n${theirs}` : theirs;
    }
    if (!incoming.sample) delete current.sample;
  }
  if (Array.isArray(data.people)) {
    for (const name of data.people) {
      if (!allPeople().some((p) => p.toLowerCase() === String(name).toLowerCase())) state.people.push(String(name));
    }
  }
  state.seeded = true;
  save();
  return { days: newDays, moments: newMoments };
}
