/**
 * views/counsel.js — "For counseling" on Your year.
 * Recent entries that may be worth bringing to counseling, and fruit worth
 * celebrating there. Each can be copied, marked as brought, and the
 * Counseling Themes page opened from here (its link is set in Keep).
 */

import { addDays, dayKey, relativeDay, formatDay } from '../dates.js';
import { getCounsel, listPrayers, realDays, setBrought, updateCounsel } from '../store.js';
import { collectEntries, kindLabel } from '../threads.js';
import { counselSignals, counselText } from '../counsel.js';
import { esc, $, copyText, flash, toast } from '../dom.js';
import { MOMENT_KINDS } from '../content.js';
import { openShare } from './share.js';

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
    ${counsel.link ? `<p><a class="btn btn-quiet" id="counsel-open" href="${esc(counsel.link)}" target="_blank" rel="noopener">Open Counseling Themes ↗</a></p>` : ''}
    <details class="card counsel-setup"${counsel.link ? '' : ' open'}>
      <summary>${counsel.link ? 'Change link and words' : 'Link your Counseling Themes page'}</summary>
      <div class="field">
        <label for="counsel-link">Counseling Themes link</label>
        <input id="counsel-link" type="url" inputmode="url" placeholder="https://claude.ai/artifact/…" value="${esc(counsel.link)}">
      </div>
      <div class="field">
        <label for="counsel-words">Your own words worth bringing (optional)</label>
        <textarea id="counsel-words" rows="2" placeholder="Words or phrases, separated by commas">${esc(counsel.words.join(', '))}</textarea>
      </div>
      <div class="field">
        <label for="counsel-fruit">Your own words for fruit to celebrate (optional)</label>
        <textarea id="counsel-fruit" rows="2" placeholder="Words or phrases, separated by commas">${esc(counsel.fruitWords.join(', '))}</textarea>
      </div>
      <p class="muted small">Kept with your journal (encrypted if cloud sync is on).</p>
      <button type="button" class="btn btn-primary" id="save-counsel">Save</button>
      <p class="status" id="counsel-save-status" role="status"></p>
    </details>
    <h3 class="area-part-title">Worth bringing${waiting.length ? ` <span class="area-count">${waiting.length}</span>` : ''}</h3>
    ${struggles.length ? `<ul class="counsel-list">${struggles.slice(0, 12).map(item).join('')}</ul>`
      : '<p class="empty card">Nothing flagged lately.</p>'}
    <div class="fruit-head">
      <h3 class="area-part-title">Fruit to celebrate</h3>
      <button type="button" class="btn btn-quiet btn-small" id="share-wins">↗ Share wins</button>
    </div>
    ${fruit.length ? `<ul class="counsel-list">${fruit.slice(0, 8).map(item).join('')}</ul>`
      : '<p class="empty card">When you write about closeness, laughter or feeling supported at home, it gathers here.</p>'}
    <p class="status" role="status" id="counsel-status"></p>
  `;

  const list = (id) => $(id, box).value.split(/[,\n]/).map((w) => w.trim().toLowerCase()).filter(Boolean);
  $('#save-counsel', box).addEventListener('click', () => {
    const link = $('#counsel-link', box).value.trim();
    if (link && !/^https:\/\//.test(link)) {
      flash($('#counsel-save-status', box), 'The link needs to start with https://');
      return;
    }
    updateCounsel({ link, words: list('#counsel-words'), fruitWords: list('#counsel-fruit') });
    renderCounsel(box);
    flash($('#counsel-status', box), 'Saved.');
    toast('Saved');
    ($('#counsel-open', box) || $('#counsel-label', box))?.focus();
  });

  // Share wins: pick from the fruit (ticked to start) and other good moments, add your own words.
  $('#share-wins', box).addEventListener('click', () => {
    const fruitIds = new Set(fruit.map((f) => f.id));
    const goodMoments = entries.filter((e) => e.kind === 'moment' && !fruitIds.has(e.id)
      && (e.showedUpAll || [e.showedUp]).some((k) => ['open', 'grace'].includes(MOMENT_KINDS[k]?.tone)));
    const winText = (e) => {
      if (e.kind === 'repent') return `Made it right after: ${e.text.split('\n')[0]}`;
      if (e.kind === 'moment') {
        const how = MOMENT_KINDS[e.showedUp];
        const all = (e.showedUpAll || [e.showedUp]).map((k) => MOMENT_KINDS[k]?.short).filter(Boolean).join(', ');
        return how.tone === 'grace' ? `${e.who} prayed for me: ${e.text}` : `${all} (${e.who}): ${e.text}`;
      }
      return e.text;
    };
    const icon = (e) => (e.kind === 'repent' ? '↺' : e.showedUp === 'prayedfor' ? '🙏' : '✦');
    const highlights = [
      ...fruit.map((e, i) => ({ at: e.at, icon: icon(e), text: winText(e), when: relativeDay(e.date), on: i < 5 })),
      ...goodMoments.map((e) => ({ at: e.at, icon: icon(e), text: winText(e), when: relativeDay(e.date), on: false })),
    ].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 20);
    openShare({
      heading: 'Share wins', eyebrow: 'WINS I’M CELEBRATING', title: 'Fruit I’m seeing',
      sub: `The last ${WINDOW} days`, highlights, pick: true, ownWords: true,
    });
  });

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
