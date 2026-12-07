/**
 * views/pages.js — photos of handwritten journal pages
 * Add a photo of today's handwritten page, type or paste what it says
 * (that's what search and the year's threads read), view it full size.
 * Used inside the Journal writing card and the Journal's day cards.
 */

import { addPage, getDay, newId, removePage, setPageText } from '../store.js';
import { compress, photosAvailable, putPhoto } from '../photos.js';
import { forgetPhoto, loadPhoto, syncNow } from '../sync.js';
import { formatTime } from '../dates.js';
import { esc, $, flash } from '../dom.js';

/**
 * The photos for the entry being written (in the writing card). Only photos
 * not yet filed show here; once the entry is saved they move into its card.
 * @param {HTMLElement} box
 * @param {string} date
 * @param {Function} onChange
 * @param {() => string} entryId  the entry being written, if it exists yet
 */
export function renderPagesEditor(box, date, onChange = () => {}, entryId = () => '') {
  if (!photosAvailable()) {
    box.innerHTML = '';
    return;
  }
  const pages = getDay(date).pages.filter((p) => !p.filed);
  const again = () => renderPagesEditor(box, date, onChange, entryId);
  box.innerHTML = `
    <div class="pages${pages.length ? ' pages-draft' : ''}">
      ${pages.length ? `<p class="pages-draft-note">📎 ${pages.length === 1 ? 'This photo goes' : 'These photos go'} with the
        entry you’re writing. Tap Save and ${pages.length === 1 ? 'it moves' : 'they move'} into that entry.</p>` : ''}
      ${pages.map((p) => `
        <div class="page-item" data-page="${esc(p.id)}">
          <button type="button" class="page-thumb" data-view-photo="${esc(p.id)}" aria-label="View the page photo full size">
            <img data-photo-id="${esc(p.id)}" alt="Handwritten page, ${esc(formatTime(p.at))}">
          </button>
          <div class="page-side">
            <label for="pt-${esc(p.id)}" class="writer-time">Page photo for this entry, ${esc(formatTime(p.at))}</label>
            <textarea id="pt-${esc(p.id)}" data-page-text="${esc(p.id)}" rows="3"
              placeholder="What it says (optional). This is what search and your threads read.">${esc(p.text)}</textarea>
            <button type="button" class="link-button" data-remove-page="${esc(p.id)}">Remove photo</button>
          </div>
        </div>`).join('')}
      <label class="btn btn-quiet file-button page-add">
        📷 ${pages.length ? 'Add another page to this entry' : 'Add a photo of my handwritten page'}
        <input type="file" accept="image/*" class="visually-hidden" data-add-page>
      </label>
      ${pages.length ? `<p class="muted small">Tip: on iPhone, open the photo in Photos, press and hold the handwriting
        to copy it, then paste it here.</p>` : ''}
      <p class="status" role="status" data-pages-status></p>
    </div>`;

  const status = $('[data-pages-status]', box);
  hydrate(box);

  $('[data-add-page]', box).addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    status.textContent = 'Saving the photo…';
    try {
      const blob = await compress(file);
      const id = newId();
      await putPhoto(id, blob, false);
      addPage(date, id, entryId() || '');
      again();
      flash($('[data-pages-status]', box), 'Photo saved. Add what it says if you like.', 4000);
      $(`[data-page-text="${CSS.escape(id)}"]`, box)?.focus();
      onChange();
      syncNow();
    } catch (err) {
      status.textContent = err.message || 'That photo couldn’t be saved. Try another.';
    }
  });

  const timers = new Map();
  box.addEventListener('input', (e) => {
    const id = e.target.dataset?.pageText;
    if (!id) return;
    clearTimeout(timers.get(id));
    timers.set(id, setTimeout(() => {
      setPageText(date, id, e.target.value);
      flash(status, 'Saved', 1500);
      onChange();
    }, 600));
  });
  box.addEventListener('focusout', (e) => {
    const id = e.target.dataset?.pageText;
    if (!id) return;
    clearTimeout(timers.get(id));
    setPageText(date, id, e.target.value);
  });

  box.addEventListener('click', async (e) => {
    const rm = e.target.closest('[data-remove-page]');
    if (rm) {
      if (rm.dataset.armed !== 'yes') {
        rm.dataset.armed = 'yes';
        rm.textContent = 'Tap again to remove';
        return;
      }
      const id = rm.dataset.removePage;
      removePage(date, id);
      await forgetPhoto(id);
      again();
      flash($('[data-pages-status]', box), 'Photo removed.');
      onChange();
    }
  });
  wireViewer(box);
}

/** Read-only thumbnails for a day card in the Journal. */
export function pageThumbs(pages) {
  if (!pages.length) return '';
  return `
    <div class="page-list">
      ${pages.map((p) => `
        <figure class="page-card">
          <button type="button" class="page-thumb" data-view-photo="${esc(p.id)}" aria-label="View the page photo full size">
            <img data-photo-id="${esc(p.id)}" alt="Handwritten page, ${esc(formatTime(p.at))}">
          </button>
          <figcaption>
            <span class="muted small">Handwritten page, ${esc(formatTime(p.at))}</span>
            ${p.text.trim() ? `<span class="journal-entry-text">${esc(p.text.trim())}</span>` : ''}
            <button type="button" class="link-button edit-link" data-edit-item="${esc(p.id)}">${p.text.trim() ? 'Edit text' : 'Add what it says'}</button>
          </figcaption>
        </figure>`).join('')}
    </div>`;
}

const urls = new Map();

/** Fill in every <img data-photo-id> under root (from this phone or the cloud). */
export function hydrate(root) {
  root.querySelectorAll('img[data-photo-id]').forEach(async (img) => {
    const id = img.dataset.photoId;
    if (!urls.has(id)) {
      const blob = await loadPhoto(id);
      if (!blob) {
        img.closest('.page-thumb')?.classList.add('page-missing');
        img.alt = 'Photo not on this phone yet';
        return;
      }
      urls.set(id, URL.createObjectURL(blob));
    }
    img.src = urls.get(id);
  });
}

/** Tapping a thumbnail opens the photo full screen. */
export function wireViewer(root) {
  if (root.dataset.viewer) return; // once per element
  root.dataset.viewer = '1';
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-view-photo]');
    if (!btn) return;
    const src = urls.get(btn.dataset.viewPhoto);
    if (!src) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'photo-viewer';
    dialog.innerHTML = `<img src="${src}" alt="Handwritten journal page">
      <button type="button" class="viewer-close" autofocus>Close</button>`;
    document.body.append(dialog);
    const close = () => { dialog.close(); dialog.remove(); btn.focus(); };
    dialog.querySelector('button').addEventListener('click', close);
    dialog.addEventListener('cancel', (ev) => { ev.preventDefault(); close(); });
    dialog.showModal();
  });
}
