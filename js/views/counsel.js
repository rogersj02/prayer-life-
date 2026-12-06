/**
 * views/counsel.js — "For counseling" on Your year.
 * Recent entries that may be worth bringing to counseling, and fruit worth
 * celebrating there. Each can be copied, marked as brought, and the
 * Counseling Themes page opened from here (its link is set in Keep).
 */

import { addDays, dayKey, relativeDay, formatDay } from '../dates.js';
import { getCounsel, listPrayers, realDays, setBrought } from '../store.js';
import { collectEntries, kindLabel } from '../threads.js';
import { counselSignals, counselText } from '../counsel.js';
import { esc, $, copyText, flash } from '../dom.js';

const WINDOW = 30; // days to look back

/** Draw the section into `box`. Re-draws itself when something changes. */
export function renderCounsel(box) {
  const today = dayKey();
  const counsel = getCounsel();
  const { open, answered } = listPrayers();
  const entries = collectEntries(realDays(), [...open, ...answered], addDays(today, -(WINDOW - 1)), today);
  const { struggles, fruit } = counselSignals(entries, counsel);
  const waiting = struggles.filter((s) => !s.brought);
  const byId = new Map([...struggles, ...fruit].map((e) => [e.id, e]));

  box.innerHTML = `
    <h2 class="section-label" id="counsel-label">For counseling</h2>
    <p class="muted small">From the last ${WINDOW} days: things that may be worth talking through, and good things
      worth naming too. Copy one to paste into your counseling notes.</p>
    ${counsel.link ? `<p><a class="btn btn-quiet" href="${esc(counsel.link)}" target="_blank" rel="noopener">Open Counseling Themes ↗</a></p>`
      : '<p class="muted small">Add your Counseling Themes link in Journal → Keep → For counseling to open it from here.</p>'}
    <h3 class="area-part-title">Worth bringing${waiting.length ? ` <span class="area-count">${waiting.length}</span>` : ''}</h3>
    ${struggles.length ? `<ul class="counsel-list">${struggles.slice(0, 12).map(item).join('')}</ul>`
      : '<p class="empty card">Nothing flagged lately.</p>'}
    <h3 class="area-part-title">Fruit to celebrate</h3>
    ${fruit.length ? `<ul class="counsel-list">${fruit.slice(0, 8).map(item).join('')}</ul>`
      : '<p class="empty card">When you write about closeness, laughter or feeling supported at home, it gathers here.</p>'}
    <p class="status" role="status" id="counsel-status"></p>
  `;

  box.querySelectorAll('[data-copy-counsel]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      const e = byId.get(btn.dataset.copyCounsel);
      const ok = await copyText(counselText(e, kindLabel(e.kind), formatDay(e.date)));
      flash($('#counsel-status', box), ok ? 'Copied. Paste it into your counseling notes.' : 'Couldn’t copy on this device.');
    }));
  box.querySelectorAll('[data-brought]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const id = btn.dataset.brought;
      setBrought(id, !byId.get(id).brought);
      renderCounsel(box);
      $(`[data-brought="${CSS.escape(id)}"]`, box)?.focus();
    }));
}

function item(e) {
  return `
    <li class="card counsel-item${e.brought ? ' counsel-done' : ''}">
      <div class="moment-meta">
        <span class="tag tag-space">${esc(kindLabel(e.kind))}</span>
        ${e.who ? `<span class="muted small">${esc(e.who)}</span>` : ''}
        <span class="muted small">${esc(relativeDay(e.date))}</span>
      </div>
      ${e.prompt ? `<p class="muted small">${esc(e.prompt)}</p>` : ''}
      <p class="counsel-text">${esc(e.text)}</p>
      <p class="thread-words muted small">Noticed: ${e.words.map((w) => `“${esc(w)}”`).join(', ')}</p>
      <div class="button-row">
        <button type="button" class="btn btn-quiet btn-small" data-copy-counsel="${esc(e.id)}">Copy for counseling</button>
        <button type="button" class="btn btn-quiet btn-small" data-brought="${esc(e.id)}" aria-pressed="${e.brought}">
          ${e.brought ? '✓ Brought it' : 'Mark as brought'}</button>
      </div>
    </li>`;
}
