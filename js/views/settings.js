/**
 * views/settings.js — the "Keep" section at the bottom of the Journal:
 * cloud sync, backup (export / import), morning reminder, custom names,
 * sample data, and how to add the app to the Home Screen.
 */

import {
  exportJSON, importJSON, getSettings, updateSettings,
  customPeople, removePerson, hasSample, clearSample, listCustomKinds, removeCustomKind,
} from '../store.js';
import { exportMarkdown } from '../export.js';
import {
  notificationSupport, requestPermission, scheduleReminder, calendarFile, isIOS, isStandalone,
} from '../reminders.js';
import { dayKey } from '../dates.js';
import { esc, $, flash, copyText, downloadText } from '../dom.js';
import { syncAvailable, getSyncStatus, freeUpPhotos, photosClearOld, KEEP_PHOTO_DAYS } from '../sync.js';
import { photoUsage } from '../photos.js';
import { renderCloud } from './cloud.js';

// True when the app runs inside another page (e.g. a preview link), where
// file downloads and installing to the Home Screen aren't available.
const embedded = (() => { try { return window.self !== window.top; } catch { return true; } })();

/**
 * @param {HTMLElement} root  where to draw
 * @param {Function} onDataChange  called after an import or clearing samples
 */
export function renderSettings(root, onDataChange) {
  const settings = getSettings();
  const people = customPeople();
  const kinds = listCustomKinds();
  const canSync = syncAvailable();
  const syncing = canSync && getSyncStatus().enabled;

  root.innerHTML = `
    <h2 class="section-label section-gap">Keep</h2>

    ${hasSample() ? `
    <section class="card" aria-labelledby="sample-h">
      <h3 id="sample-h" class="card-label">Sample day</h3>
      <p>Yesterday’s entry is an example so you can see how things look.</p>
      <button type="button" class="btn btn-quiet" id="clear-sample">Clear sample data</button>
    </section>` : ''}

    ${canSync ? '<div id="cloud-sync"></div>' : ''}

    <section class="card" aria-labelledby="backup-h">
      <h3 id="backup-h" class="card-label">Back up</h3>
      <p>${syncing
        ? 'Cloud sync keeps an encrypted copy safe. You can also keep a copy of your own:'
        : 'Unless cloud sync is on, everything lives only on this phone. Copy a backup somewhere safe now and then.'}</p>
      <div class="button-row">
        <button type="button" class="btn btn-quiet" data-export="json">Export JSON</button>
        <button type="button" class="btn btn-quiet" data-export="md">Export Markdown</button>
      </div>
      <div id="export-out" hidden>
        <label for="export-text" id="export-label">Backup</label>
        <textarea id="export-text" class="mono" rows="8" readonly></textarea>
        <div class="button-row">
          <button type="button" class="btn btn-quiet" id="copy-export">Copy</button>
          ${embedded ? '' : '<button type="button" class="btn btn-quiet" id="download-export">Save as file</button>'}
        </div>
      </div>
      <p class="status" id="export-status" role="status"></p>

      <details class="import">
        <summary>Import a JSON backup</summary>
        <p class="muted">Paste a JSON backup or choose a file. It’s merged in; nothing here is deleted.</p>
        <label for="import-text" class="visually-hidden">JSON backup to import</label>
        <textarea id="import-text" class="mono" rows="5" placeholder='{"app": "safe-and-seen", ...}'></textarea>
        <div class="button-row">
          <label class="btn btn-quiet file-button">
            Choose file<input type="file" id="import-file" accept=".json,application/json" class="visually-hidden">
          </label>
          <button type="button" class="btn btn-primary" id="do-import">Import</button>
        </div>
        <p class="status" id="import-status" role="status"></p>
      </details>
    </section>

    <section class="card" aria-labelledby="space-h">
      <h3 id="space-h" class="card-label">Space on this phone</h3>
      <div id="space-info"><p class="muted small">Checking…</p></div>
      <p class="status" id="space-status" role="status"></p>
    </section>

    <section class="card" aria-labelledby="reminder-h">
      <h3 id="reminder-h" class="card-label">Morning reminder</h3>
      <div class="field">
        <label for="reminder-time">Time</label>
        <input id="reminder-time" type="time" value="${esc(settings.reminderTime)}">
      </div>
      <div id="reminder-notify"></div>
      ${embedded ? `<p class="muted small">Reminders work once Safe and Seen is installed from its own web address
        (see the README). In this preview, an iPhone alarm or a calendar event is the simplest nudge.</p>` : `
      <p class="muted small">Web apps can’t wake themselves up on a schedule, so app notifications only arrive
        while Safe and Seen is open or still running in the background. For a dependable nudge every morning,
        add a repeating calendar reminder:</p>
      <button type="button" class="btn btn-quiet" id="calendar-reminder">Add to calendar</button>`}
      <p class="status" id="reminder-status" role="status"></p>
    </section>

    ${people.length ? `
    <section class="card" aria-labelledby="people-h">
      <h3 id="people-h" class="card-label">Your names</h3>
      <p class="muted small">Removing a name hides its chip. Past moments keep it.</p>
      <ul class="name-list">
        ${people.map((p) => `
          <li><span>${esc(p)}</span>
            <button type="button" class="link-button" data-remove-person="${esc(p)}"
              aria-label="Remove ${esc(p)}">Remove</button></li>`).join('')}
      </ul>
    </section>` : ''}

    ${kinds.length ? `
    <section class="card" aria-labelledby="kinds-h">
      <h3 id="kinds-h" class="card-label">Your own “How did I show up?” choices</h3>
      <p class="muted small">Removing one hides its chip. Past moments keep it, and it still counts in Your year.</p>
      <ul class="name-list">
        ${kinds.map((k) => `
          <li><span>${esc(k.label)} <span class="muted small">· ${k.tone === 'closed' ? 'pulled back' : 'made room'}</span></span>
            <button type="button" class="link-button" data-remove-kind="${esc(k.id)}"
              aria-label="Remove ${esc(k.label)}">Remove</button></li>`).join('')}
      </ul>
    </section>` : ''}

    ${embedded ? `
    <section class="card" aria-labelledby="install-h">
      <h3 id="install-h" class="card-label">This is a preview</h3>
      <p>Your entries are saved in this browser. To install Safe and Seen on your Home Screen and use it offline,
        put it on its own web address (for example with Netlify), then add it from Safari.</p>
    </section>` : !isStandalone() ? `
    <section class="card" aria-labelledby="install-h">
      <h3 id="install-h" class="card-label">Add to Home Screen</h3>
      <p>${isIOS()
        ? 'In Safari, tap the Share button, then “Add to Home Screen”. It will open like an app and work offline.'
        : 'Use your browser’s menu and choose “Install app” or “Add to Home Screen”.'}</p>
    </section>` : ''}

    <p class="muted small about">${syncing
      ? 'No accounts. Only an encrypted copy leaves this phone, and only your passphrase can open it.'
      : 'Safe and Seen keeps no accounts and sends nothing anywhere.'}</p>
  `;

  if (canSync) renderCloud($('#cloud-sync', root), onDataChange);
  wireSample(root, onDataChange);
  wireExport(root);
  wireImport(root, onDataChange);
  wireReminder(root);
  showSpace(root);
  root.querySelectorAll('[data-remove-kind]').forEach((btn) =>
    btn.addEventListener('click', () => {
      removeCustomKind(btn.dataset.removeKind);
      renderSettings(root, onDataChange);
      $('#reminder-time', root).focus();
    }));
  root.querySelectorAll('[data-remove-person]').forEach((btn) =>
    btn.addEventListener('click', () => {
      removePerson(btn.dataset.removePerson);
      renderSettings(root, onDataChange);
      $('#reminder-time', root).focus();
    }));
}

/** "1.2 MB" / "340 KB". */
function size(bytes) {
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1e3))} KB`;
}

async function showSpace(root) {
  const box = $('#space-info', root);
  if (!box) return;
  const text = (localStorage.getItem('safe-and-seen:v1') || '').length * 2; // stored as UTF-16
  const { count, bytes, inCloud } = await photoUsage();
  const clearing = photosClearOld();
  box.innerHTML = `
    <p>Journal writing: ${size(text)}<br>
      Page photos: ${count ? `${count} on this phone, ${size(bytes)}` : 'none on this phone'}</p>
    <p class="muted small">${clearing
      ? `Photos are kept safely in the cloud. After ${KEEP_PHOTO_DAYS} days they’re cleared from this phone and download again when you open one.`
      : 'Without cloud sync, page photos live only on this phone, so they’re never cleared. Turn on cloud sync to keep older photos in the cloud instead.'}</p>
    ${clearing && inCloud ? `<button type="button" class="btn btn-quiet" id="free-up">Free up space now</button>` : ''}`;
  $('#free-up', root)?.addEventListener('click', async () => {
    const n = await freeUpPhotos();
    await showSpace(root);
    flash($('#space-status', root), n ? `Cleared ${n} photo${n === 1 ? '' : 's'} from this phone. ${n === 1 ? 'It’s' : 'They’re'} still in the cloud.` : 'Nothing to clear.');
    $('#space-h', root).setAttribute('tabindex', '-1');
    $('#space-h', root).focus();
  });
}

function wireSample(root, onDataChange) {
  $('#clear-sample', root)?.addEventListener('click', () => {
    clearSample();
    onDataChange();
  });
}

function wireExport(root) {
  const out = $('#export-out', root);
  const text = $('#export-text', root);
  const status = $('#export-status', root);
  let kind = 'json';

  root.querySelectorAll('[data-export]').forEach((btn) =>
    btn.addEventListener('click', () => {
      kind = btn.dataset.export;
      text.value = kind === 'json' ? exportJSON() : exportMarkdown();
      $('#export-label', root).textContent = kind === 'json' ? 'JSON backup' : 'Markdown journal';
      out.hidden = false;
      text.focus();
      text.select();
    }));

  $('#copy-export', root).addEventListener('click', async () => {
    flash(status, (await copyText(text.value, text)) ? 'Copied.' : 'Select the text and copy it.');
  });
  $('#download-export', root)?.addEventListener('click', () => {
    const name = `safe-and-seen-${dayKey()}.${kind === 'json' ? 'json' : 'md'}`;
    downloadText(name, text.value, kind === 'json' ? 'application/json' : 'text/markdown');
  });
}

function wireImport(root, onDataChange) {
  const text = $('#import-text', root);
  const status = $('#import-status', root);

  $('#import-file', root).addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) text.value = await file.text();
  });

  $('#do-import', root).addEventListener('click', () => {
    if (!text.value.trim()) {
      status.textContent = 'Paste a backup or choose a file first.';
      text.focus();
      return;
    }
    try {
      const { days, moments } = importJSON(text.value);
      onDataChange();
      // The journal has re-rendered; announce the result there.
      const msg = `Imported. ${days} new day${days === 1 ? '' : 's'}, ${moments} new moment${moments === 1 ? '' : 's'}.`;
      flash($('#journal-count'), msg, 5000);
    } catch (err) {
      status.textContent = err instanceof SyntaxError
        ? 'That isn’t valid JSON. Use a backup made with “Export JSON”.'
        : err.message;
    }
  });
}

function wireReminder(root) {
  const time = $('#reminder-time', root);
  const box = $('#reminder-notify', root);
  const status = $('#reminder-status', root);

  const draw = () => {
    if (embedded) return; // notifications need the installed app
    const support = notificationSupport();
    const { reminderOn } = getSettings();
    if (!support.ok) {
      const why = {
        'ios-browser': 'On iPhone, app notifications work only after Safe and Seen is added to the Home Screen. Open it from there to turn them on.',
        unsupported: 'This browser can’t show notifications from web apps.',
        denied: 'Notifications are turned off for this app. You can allow them in your device settings.',
      }[support.reason];
      box.innerHTML = `<p class="muted small">${esc(why)}</p>`;
      return;
    }
    box.innerHTML = `
      <label class="switch">
        <input type="checkbox" id="reminder-on" ${reminderOn && Notification.permission === 'granted' ? 'checked' : ''}>
        <span>Notify me (if I haven’t prayed yet)</span>
      </label>`;
    $('#reminder-on', box).addEventListener('change', async (e) => {
      if (e.target.checked) {
        const allowed = await requestPermission();
        updateSettings({ reminderOn: allowed });
        if (!allowed) {
          draw();
          return;
        }
        flash(status, 'Reminder on.');
      } else {
        updateSettings({ reminderOn: false });
        flash(status, 'Reminder off.');
      }
      scheduleReminder();
    });
  };
  draw();

  time.addEventListener('change', () => {
    if (!time.value) return;
    updateSettings({ reminderTime: time.value });
    scheduleReminder();
    flash(status, 'Time saved.');
  });

  $('#calendar-reminder', root)?.addEventListener('click', () => {
    downloadText('safe-and-seen-morning.ics', calendarFile(time.value || '06:30'), 'text/calendar');
    flash(status, 'Open the downloaded file to add the daily reminder to your calendar.', 6000);
  });
}
