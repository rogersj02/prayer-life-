/**
 * dates.js
 * Small helpers for working with local calendar days.
 * A "day key" is a local date string like "2026-12-04".
 */

const pad = (n) => String(n).padStart(2, '0');

/** Day key for a Date, in the device's local time zone. */
export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Turn a day key back into a local Date at midnight. */
export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Day key `n` days from `key` (negative for the past). */
export function addDays(key, n) {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** A stable whole number for a day, used to rotate daily content. */
export function dayNumber(key) {
  const [y, m, d] = key.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

/** Pick the item for a given day from a rotating list. */
export function pickForDay(list, key) {
  return list[dayNumber(key) % list.length];
}

/** "Friday, 4 December" (locale aware). Adds the year if not this year. */
export function formatDay(key) {
  const date = parseKey(key);
  const opts = { weekday: 'long', month: 'long', day: 'numeric' };
  if (date.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
  return date.toLocaleDateString(undefined, opts);
}

/** "7:42 AM" style time for an ISO timestamp. */
export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** Friendly relative label: Today, Yesterday, or the full date. */
export function relativeDay(key) {
  const today = dayKey();
  if (key === today) return 'Today';
  if (key === addDays(today, -1)) return 'Yesterday';
  return formatDay(key);
}
