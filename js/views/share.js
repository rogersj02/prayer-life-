/**
 * views/share.js — share your celebrations as one phone-sized picture.
 * openShare(data) shows a preview first (nothing leaves the phone until you
 * tap Share). The picture is drawn on a canvas at 1080 × 1920 and handed to
 * the phone's share sheet, where Messages is one of the choices. You choose
 * whether your own words (the highlights) go in, or just the numbers.
 *
 * data = {
 *   eyebrow, title, sub,                 // the heading on the picture
 *   heading,                             // the sheet's heading
 *   stats: [{ icon, n, label }],          // big numbers (may be empty)
 *   highlights: [{ icon, text, when, on }],  // newest first; on = ticked to start
 *   pick,                                // true: tick which highlights go in
 *   ownWords,                            // true: add lines in your own words
 * }
 */

import { esc, toast } from '../dom.js';

const W = 1080;
const H = 1920;
const SERIF = "'Literata', Georgia, serif";
const SANS = "'Source Sans 3', -apple-system, system-ui, sans-serif";

let withWords = true;
let ownText = ''; // your own words, kept while the app is open

export async function openShare(input) {
  const data = {
    eyebrow: 'SO FAR THIS YEAR', title: 'God showing up', sub: '', heading: 'Share my celebrations',
    stats: [], highlights: [], pick: false, ownWords: false, ...input,
  };
  const chosen = new Set(data.highlights.map((h, i) => (h.on ? i : -1)).filter((i) => i >= 0));
  const opener = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.className = 'edit-sheet share-sheet';
  dialog.setAttribute('aria-labelledby', 'share-h');
  dialog.innerHTML = `
    <div class="edit-form">
      <h2 id="share-h" class="card-label" tabindex="-1">${esc(data.heading)}</h2>
      <p class="muted small">This is exactly what will be sent. Nothing leaves your phone until you tap Share.</p>
      <img class="share-preview" alt="Preview of the picture to share">
      ${data.pick ? `
      <fieldset class="share-pick"><legend>Which wins go in?</legend>
        ${data.highlights.length ? data.highlights.map((h, i) => `
          <label class="check-row"><input type="checkbox" data-pick="${i}" ${chosen.has(i) ? 'checked' : ''}>
            <span>${esc(h.icon)} ${esc(h.text)} <span class="muted small">${esc(h.when)}</span></span></label>`).join('')
          : '<p class="muted small">Nothing gathered from the last 30 days yet. Add your own below.</p>'}
      </fieldset>` : `
      <label class="check-row"><input type="checkbox" data-words ${withWords ? 'checked' : ''}>
        <span>Include highlights (my own words)</span></label>`}
      ${data.ownWords ? `
      <div class="field"><label for="share-own">Add wins in my own words <span class="muted">(one per line)</span></label>
        <textarea id="share-own" rows="3" placeholder="e.g. I stayed calm when plans changed">${esc(ownText)}</textarea></div>` : ''}
      <div class="button-row">
        <button type="button" class="btn btn-primary" data-share-pic>Share picture</button>
        <button type="button" class="btn btn-quiet" data-share-text>Send as a text</button>
      </div>
      <p class="muted small">Pick Messages in the share sheet to text it.</p>
      <p><button type="button" class="link-button" data-close>Close</button></p>
    </div>`;
  document.body.append(dialog);
  const close = () => {
    dialog.close();
    dialog.remove();
    if (opener && document.contains(opener)) opener.focus();
  };
  dialog.querySelector('[data-close]').addEventListener('click', close);
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

  const img = dialog.querySelector('.share-preview');
  let blob = null;
  // What goes on the picture right now.
  const current = () => {
    const mine = data.ownWords
      ? ownText.split('\n').map((t) => t.trim()).filter(Boolean).map((text) => ({ icon: '♥', text, when: 'In my words' }))
      : [];
    const picked = data.pick ? data.highlights.filter((h, i) => chosen.has(i)) : (withWords ? data.highlights : []);
    return { ...data, highlights: [...mine, ...picked] };
  };
  let drawing = Promise.resolve();
  const draw = () => {
    drawing = drawing.then(async () => {
      blob = await drawCard(current());
      if (img.src) URL.revokeObjectURL(img.src);
      img.src = URL.createObjectURL(blob);
    });
    return drawing;
  };
  dialog.querySelector('[data-words]')?.addEventListener('change', (e) => {
    withWords = e.target.checked;
    draw();
  });
  dialog.querySelectorAll('[data-pick]').forEach((box) => box.addEventListener('change', () => {
    const i = Number(box.dataset.pick);
    if (box.checked) chosen.add(i); else chosen.delete(i);
    draw();
  }));
  let typing = null;
  dialog.querySelector('#share-own')?.addEventListener('input', (e) => {
    ownText = e.target.value;
    clearTimeout(typing);
    typing = setTimeout(draw, 400);
  });
  dialog.showModal();
  dialog.querySelector('#share-h').focus();
  await draw();

  dialog.querySelector('[data-share-pic]').addEventListener('click', async () => {
    clearTimeout(typing);
    await draw(); // make sure the picture matches what's ticked and typed
    const file = new File([blob], `${data.title.toLowerCase().replace(/[^a-z]+/g, '-')}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        toast('Shared');
      } catch (err) {
        if (err.name !== 'AbortError') toast('Couldn’t share. Try again.');
      }
      return;
    }
    // No share sheet (e.g. a computer): save the picture instead.
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('Picture saved');
  });

  dialog.querySelector('[data-share-text]').addEventListener('click', async () => {
    const text = asText(current());
    if (navigator.share) {
      try {
        await navigator.share({ text });
        toast('Shared');
      } catch (err) {
        if (err.name !== 'AbortError') toast('Couldn’t share. Try again.');
      }
      return;
    }
    location.href = `sms:?&body=${encodeURIComponent(text)}`;
  });
}

/** The same celebrations as a plain text message. */
export function asText({ title, sub, stats, highlights }) {
  return [
    sub ? `${title} · ${sub}` : title,
    ...(stats.length ? ['', ...stats.map((s) => `${s.icon} ${s.n} ${s.label}`)] : []),
    ...(highlights.length ? ['', ...(stats.length ? ['Highlights:'] : []), ...highlights.map((h) => `${h.icon} ${h.text}`)] : []),
    '',
    'They are new every morning. (Lamentations 3:23)',
  ].join('\n');
}

/** Draw the card and return it as a PNG blob. */
async function drawCard({ eyebrow, title, sub, stats, highlights }) {
  try { await document.fonts?.ready; } catch { /* fonts are a nicety */ }
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#dcebf7');
  bg.addColorStop(0.5, '#f3efe9');
  bg.addColorStop(1, '#fbe2d2');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  const pad = 96;
  let y = 170;
  g.fillStyle = '#a64e2f';
  g.font = `600 34px ${SANS}`;
  spaced(g, eyebrow, pad, y, 5);
  y += 110;
  g.fillStyle = '#263340';
  g.font = `500 92px ${SERIF}`;
  y = wrapAt(g, title, pad, y, W - pad * 2, 104, 2) - 104;
  y += 70;
  g.fillStyle = '#55636f';
  g.font = `400 42px ${SANS}`;
  if (sub) g.fillText(sub, pad, y);
  y += 70;

  // Numbers: two per row.
  const gap = 32;
  const cw = (W - pad * 2 - gap) / 2;
  const ch = 250;
  stats.forEach((s, i) => {
    const x = pad + (i % 2) * (cw + gap);
    const top = y + Math.floor(i / 2) * (ch + gap);
    roundRect(g, x, top, cw, ch, 36, 'rgba(255,255,255,0.78)');
    g.fillStyle = '#263340';
    g.font = `500 112px ${SERIF}`;
    g.fillText(String(s.n), x + 40, top + 130);
    g.font = `400 58px ${SANS}`;
    g.fillText(s.icon, x + cw - 110, top + 110);
    g.fillStyle = '#55636f';
    g.font = `600 36px ${SANS}`;
    wrap(g, s.label, x + 40, top + 192, cw - 80, 42, 2);
  });
  y += stats.length ? Math.ceil(stats.length / 2) * (ch + gap) + 40 : 0;

  // Highlights, as many as fit.
  const footerTop = H - 190;
  if (highlights.length) {
    g.fillStyle = '#a64e2f';
    g.font = `600 34px ${SANS}`;
    if (stats.length) {
      spaced(g, 'HIGHLIGHTS', pad, y + 20, 5);
      y += 80;
    }
    for (const h of highlights) {
      g.font = `400 44px ${SANS}`;
      const lines = linesFor(g, h.text, W - pad * 2 - 80, 3);
      const need = lines.length * 58 + 52;
      if (y + need > footerTop - 20) break;
      g.fillStyle = '#263340';
      g.fillText(h.icon, pad, y + 40);
      lines.forEach((line, i) => g.fillText(line, pad + 80, y + 40 + i * 58));
      g.fillStyle = '#55636f';
      g.font = `400 32px ${SANS}`;
      g.fillText(h.when, pad + 80, y + 40 + lines.length * 58 - 6);
      y += need + 20;
    }
  }

  g.fillStyle = '#55636f';
  g.font = `italic 400 44px ${SERIF}`;
  g.fillText('They are new every morning.', pad, H - 120);
  g.font = `600 30px ${SANS}`;
  g.fillText('Lamentations 3:23', pad, H - 70);

  return new Promise((resolve) => c.toBlob(resolve, 'image/png'));
}

function spaced(g, text, x, y, space) {
  for (const ch of text) {
    g.fillText(ch, x, y);
    x += g.measureText(ch).width + space;
  }
}

function roundRect(g, x, y, w, h, r, fill) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

/** Split text into at most `max` lines that fit `width`, ending with … if cut. */
function linesFor(g, text, width, max) {
  const words = String(text).replace(/\s+/g, ' ').trim().split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width <= width) { line = next; continue; }
    if (line) lines.push(line);
    line = w;
    if (lines.length === max) break;
  }
  if (lines.length < max && line) lines.push(line);
  const used = lines.join(' ').split(' ').length;
  if (used < words.length && lines.length) {
    let last = lines[lines.length - 1];
    while (last && g.measureText(`${last}…`).width > width) last = last.slice(0, -1);
    lines[lines.length - 1] = `${last.trimEnd()}…`;
  }
  return lines;
}

/** Draw wrapped text; returns the y below the last line. */
function wrapAt(g, text, x, y, width, lh, max) {
  const lines = linesFor(g, text, width, max);
  lines.forEach((line, i) => g.fillText(line, x, y + i * lh));
  return y + lines.length * lh;
}

function wrap(g, text, x, y, width, lh, max) {
  linesFor(g, text, width, max).forEach((line, i) => g.fillText(line, x, y + i * lh));
}

