/**
 * views/cloud.js — the "Cloud sync" card in Journal → Keep.
 * Turn sync on with a passphrase, see when it last synced, turn it off,
 * or delete the cloud copy.
 */

import {
  connect, createVault, disconnect, deleteCloudCopy, syncNow, getSyncStatus, onSyncStatus,
} from '../sync.js';
import { formatTime } from '../dates.js';
import { $ } from '../dom.js';

const MIN_LENGTH = 16;

/**
 * @param {HTMLElement} box  where to draw
 * @param {Function} onDataChange  called when entries arrive, to redraw the journal
 */
export function renderCloud(box, onDataChange) {
  if (getSyncStatus().enabled) renderOn(box, onDataChange);
  else renderOff(box, onDataChange);
}

/* ---------- sync is off: ask for a passphrase ---------- */

function renderOff(box, onDataChange, note = '') {
  box.innerHTML = `
    <section class="card" aria-labelledby="cloud-h">
      <h3 id="cloud-h" class="card-label">Cloud sync</h3>
      <p>Keep a private copy of your journal off this phone, so it’s safe if the phone is lost and can open on
        other devices. It’s locked with your passphrase <em>before</em> it leaves, so nobody without the
        passphrase can read it: not Netlify, not anyone.</p>
      <form id="cloud-form" novalidate>
        <!-- Lets iCloud Keychain offer to remember the passphrase. -->
        <input class="visually-hidden" type="text" name="username" autocomplete="username"
               value="Safe and Seen journal" readonly tabindex="-1" aria-hidden="true">
        <div class="field">
          <label for="cloud-pass">Passphrase</label>
          <input id="cloud-pass" name="password" type="password" autocomplete="current-password"
                 autocapitalize="off" spellcheck="false" aria-describedby="cloud-hint cloud-error">
        </div>
        <p class="muted small" id="cloud-hint">At least ${MIN_LENGTH} characters. A short sentence only you would
          know works well. Use the same passphrase on any other device.</p>
        <label class="switch"><input type="checkbox" id="cloud-show"><span>Show passphrase</span></label>
        <p class="field-error" id="cloud-error" aria-live="polite"></p>
        <button type="submit" class="btn btn-primary btn-wide" id="cloud-go">Turn on cloud sync</button>
      </form>
      <p class="status" id="cloud-status" role="status">${note}</p>
    </section>`;

  const form = $('#cloud-form', box);
  const pass = $('#cloud-pass', box);
  const error = $('#cloud-error', box);
  const status = $('#cloud-status', box);
  const go = $('#cloud-go', box);

  $('#cloud-show', box).addEventListener('change', (e) => {
    pass.type = e.target.checked ? 'text' : 'password';
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.textContent = '';
    if (pass.value.length < MIN_LENGTH) {
      error.textContent = `Use at least ${MIN_LENGTH} characters. A short sentence is easy to remember.`;
      pass.focus();
      return;
    }
    go.disabled = true;
    status.textContent = 'Unlocking… this takes a few seconds.';
    try {
      const result = await connect(pass.value);
      if (result.found) {
        onDataChange(); // redraws the journal, including this card
      } else {
        renderConfirm(box, onDataChange, result.secrets, pass.value);
      }
    } catch (err) {
      go.disabled = false;
      status.textContent = '';
      error.textContent = err.message || 'Something went wrong. Please try again.';
    }
  });
}

/* ---------- first device: confirm and create the cloud copy ---------- */

function renderConfirm(box, onDataChange, secrets, firstEntry) {
  box.innerHTML = `
    <section class="card" aria-labelledby="cloud-h">
      <h3 id="cloud-h" class="card-label">Cloud sync</h3>
      <p><strong>No cloud copy uses this passphrase yet.</strong></p>
      <p>If you’ve already turned on sync on another device, go back and check the passphrase.
        Otherwise, type it once more to start your cloud copy.</p>
      <form id="cloud-confirm" novalidate>
        <input class="visually-hidden" type="text" name="username" autocomplete="username"
               value="Safe and Seen journal" readonly tabindex="-1" aria-hidden="true">
        <div class="field">
          <label for="cloud-pass2">Passphrase again</label>
          <input id="cloud-pass2" name="password" type="password" autocomplete="new-password"
                 autocapitalize="off" spellcheck="false" aria-describedby="cloud-error">
        </div>
        <p class="field-error" id="cloud-error" aria-live="polite"></p>
        <div class="button-row">
          <button type="submit" class="btn btn-primary" id="cloud-create">Start cloud copy</button>
          <button type="button" class="btn btn-quiet" id="cloud-back">Back</button>
        </div>
      </form>
      <p class="status" id="cloud-status" role="status"></p>
    </section>`;

  const pass2 = $('#cloud-pass2', box);
  const error = $('#cloud-error', box);
  pass2.focus();

  $('#cloud-back', box).addEventListener('click', () => renderOff(box, onDataChange));
  $('#cloud-confirm', box).addEventListener('submit', async (e) => {
    e.preventDefault();
    if (pass2.value !== firstEntry) {
      error.textContent = 'That doesn’t match. Type the same passphrase again.';
      pass2.focus();
      return;
    }
    $('#cloud-create', box).disabled = true;
    $('#cloud-status', box).textContent = 'Saving your journal to the cloud…';
    await createVault(secrets);
    renderOn(box, onDataChange);
  });
}

/* ---------- sync is on ---------- */

function renderOn(box, onDataChange) {
  box.innerHTML = `
    <section class="card" aria-labelledby="cloud-h">
      <h3 id="cloud-h" class="card-label">Cloud sync</h3>
      <p><strong>On.</strong> An encrypted copy of your journal is kept in the cloud and updates as you write.</p>
      <p class="status status-left" id="cloud-live" role="status"></p>
      <div class="button-row">
        <button type="button" class="btn btn-quiet" id="cloud-now">Sync now</button>
        <button type="button" class="btn btn-quiet" id="cloud-off">Turn off on this phone</button>
      </div>
      <p class="muted small">Keep your passphrase somewhere safe, such as a password manager or written down.
        It can’t be reset: without it, the cloud copy can’t be opened. To use another device, open Safe and Seen
        there and enter the same passphrase.</p>
      <details class="import">
        <summary>Delete the cloud copy</summary>
        <p class="muted small">Removes the encrypted copy from the cloud for good and turns sync off.
          Your journal on this phone stays.</p>
        <button type="button" class="btn btn-quiet" id="cloud-delete">Delete cloud copy</button>
      </details>
    </section>`;

  const live = $('#cloud-live', box);
  const draw = (s) => {
    if (!live.isConnected) return stop();
    live.textContent = describe(s);
    live.classList.toggle('status-warn', s.state === 'error');
  };
  const stop = onSyncStatus(draw);
  draw(getSyncStatus());

  $('#cloud-now', box).addEventListener('click', () => syncNow());
  $('#cloud-off', box).addEventListener('click', () => {
    stop();
    disconnect();
    renderOff(box, onDataChange, 'Sync is off on this phone. Your journal stays here and the cloud copy is kept.');
    $('#cloud-pass', box).focus();
  });

  const del = $('#cloud-delete', box);
  del.addEventListener('click', async () => {
    if (del.dataset.armed !== 'yes') {
      del.dataset.armed = 'yes';
      del.textContent = 'Yes, delete the cloud copy';
      return;
    }
    del.disabled = true;
    try {
      await deleteCloudCopy();
      stop();
      renderOff(box, onDataChange, 'The cloud copy is deleted. Your journal is still on this phone.');
    } catch (err) {
      del.disabled = false;
      live.textContent = err.message;
    }
  });
}

/** Words for the current sync state. */
function describe(s) {
  if (s.state === 'syncing') return 'Syncing…';
  if (s.state === 'offline' || s.state === 'error') return s.message;
  if (!s.lastSync) return 'Not synced yet.';
  const mins = Math.round((Date.now() - s.lastSync) / 60000);
  if (mins < 1) return 'Synced just now.';
  if (mins < 60) return `Synced ${mins} minute${mins === 1 ? '' : 's'} ago.`;
  return `Last synced at ${formatTime(new Date(s.lastSync).toISOString())}.`;
}
