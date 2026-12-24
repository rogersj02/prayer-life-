/**
 * reminders.js
 * The optional morning reminder.
 *
 * An honest note: a web app with no server can't wake itself up on a
 * schedule. So the in-app notification only fires while Safe and Seen is
 * open, or still alive in the background. For a dependable daily nudge we
 * also offer a calendar file (.ics) with a repeating morning alarm.
 */

import { getSettings, prayerRhythm } from './store.js';
import { PRAYERS } from './content.js';
import { dayKey, pickForDay } from './dates.js';

let timer = null;

export function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

export function isIOS() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/**
 * Can this device show notifications from the app right now?
 * Returns { ok: true } or { ok: false, reason }.
 */
export function notificationSupport() {
  if (isIOS() && !isStandalone()) return { ok: false, reason: 'ios-browser' };
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return { ok: false, reason: 'unsupported' };
  if (Notification.permission === 'denied') return { ok: false, reason: 'denied' };
  return { ok: true };
}

/** Ask permission (must be called from a tap). Resolves true if allowed. */
export async function requestPermission() {
  if (!('Notification' in window)) return false;
  const result = await Notification.requestPermission();
  return result === 'granted';
}

/** Milliseconds from now until the next "HH:MM". */
function msUntil(time) {
  const [h, m] = time.split(':').map(Number);
  const now = new Date();
  const next = new Date(now);
  next.setHours(h, m, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next - now;
}

/** (Re)start the timer from the current settings. Safe to call any time. */
export function scheduleReminder() {
  clearTimeout(timer);
  const { reminderOn, reminderTime } = getSettings();
  if (!reminderOn || !('Notification' in window) || Notification.permission !== 'granted') return;
  timer = setTimeout(fireReminder, msUntil(reminderTime));
}

async function fireReminder() {
  try {
    if (!prayerRhythm().prayedToday) {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification('Safe and Seen', {
        body: (({ stanzas }) => `${stanzas[0]} ${stanzas[1]}`)(pickForDay(PRAYERS, dayKey())), // today's prayer
        icon: 'icons/icon-192.png',
        badge: 'icons/icon-192.png',
        tag: 'morning-prayer',
        data: { url: './#pray' },
      });
    }
  } catch (err) {
    console.warn('Safe and Seen: reminder could not be shown', err);
  }
  scheduleReminder();
}

/** A calendar file with a daily 5-minute event and an alert at `time`. */
export function calendarFile(time) {
  const [h, m] = time.split(':');
  const start = new Date();
  start.setDate(start.getDate() + 1);
  const ymd = `${start.getFullYear()}${String(start.getMonth() + 1).padStart(2, '0')}${String(start.getDate()).padStart(2, '0')}`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const icsText = (s) => s.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`);
  const url = new URL('./#pray', location.href).href;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Safe and Seen//Morning prayer//EN',
    'BEGIN:VEVENT',
    'UID:safe-and-seen-morning-prayer',
    `DTSTAMP:${stamp}`,
    `DTSTART:${ymd}T${h}${m}00`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:Safe and Seen: morning prayer',
    // One event repeats every day, so it carries both prayers; they take turns in the app.
    `DESCRIPTION:${icsText(PRAYERS.map((p) => p.stanzas.join(' ')).join('\n\n')).replace(/\n/g, '\\n')}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Safe and Seen: morning prayer',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
