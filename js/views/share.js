/**
 * views/share.js — share your celebrations as one phone-sized picture.
 * openShare(data) shows a preview first (nothing leaves the phone until you
 * tap Share). The picture is drawn on a canvas at 1080 × 1920 and handed to
 * the phone's share sheet, where Messages is one of the choices. You choose
 * whether your own words (the highlights) go in, or just the numbers.
 *
 * data = {
 *   dayNo, year, stats: [{ icon, n, label }],
 *   highlights: [{ icon, text, when }]   // newest first
 * }
 */

import { toast } from '../dom.js';

const W = 1080;
const H = 1920;
const SERIF = "'Literata', Georgia, serif";
const SANS = "'Source Sans 3', -apple-system, system-ui, sans-serif";

let withWords = true;

export async function openShare(data) {
  const opener = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.className = 'edit-sheet share-sheet';
  dialog.setAttribute('aria-labelledby', 'share-h');
  dialog.innerHTML = `
    <div class="edit-form">
      <h2 id="share-h" class="card-label" tabindex="-1">Share my celebrations</h2>
      <p class="muted small">This is exactly what will be sent. Nothing leaves your phone until you tap Share.</p>
      <img class="share-preview" alt="Preview of the picture to share">
      <label class="check-row"><input type="checkbox" data-words ${withWords ? 'checked' : ''}>
        <span>Include highlights (my own words)</span></label>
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
  const draw = async () => {
    blob = await drawCard({ ...data, highlights: withWords ? data.highlights : [] });
    if (img.src) URL.revokeObjectURL(img.src);
    img.src = URL.createObjectURL(blob);
  };
  dialog.querySelector('[data-words]').addEventListener('change', (e) => {
    withWords = e.target.checked;
    draw();
  });
  dialog.showModal();
  dialog.querySelector('#share-h').focus();
  await draw();

  dialog.querySelector('[data-share-pic]').addEventListener('click', async () => {
    const file = new File([blob], 'god-showing-up.png', { type: 'image/png' });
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
    const text = asText({ ...data, highlights: withWords ? data.highlights : [] });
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
export function asText({ dayNo, year, stats, highlights }) {
  return [
    `God showing up · Day ${Math.min(dayNo, year)} of ${year}`,
    '',
    ...stats.map((s) => `${s.icon} ${s.n} ${s.label}`),
    ...(highlights.length ? ['', 'Highlights:', ...highlights.map((h) => `${h.icon} ${h.text}`)] : []),
    '',
    'They are new every morning. (Lamentations 3:23)',
  ].join('\n');
}

/** Draw the card and return it as a PNG blob. */
async function drawCard({ dayNo, year, stats, highlights }) {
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
  spaced(g, 'SO FAR THIS YEAR', pad, y, 5);
  y += 110;
  g.fillStyle = '#263340';
  g.font = `500 92px ${SERIF}`;
  g.fillText('God showing up', pad, y);
  y += 70;
  g.fillStyle = '#55636f';
  g.font = `400 42px ${SANS}`;
  g.fillText(`Day ${Math.min(dayNo, year)} of ${year}`, pad, y);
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
  y += Math.ceil(stats.length / 2) * (ch + gap) + 40;

  // Highlights, as many as fit.
  const footerTop = H - 190;
  if (highlights.length) {
    g.fillStyle = '#a64e2f';
    g.font = `600 34px ${SANS}`;
    spaced(g, 'HIGHLIGHTS', pad, y + 20, 5);
    y += 80;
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

function wrap(g, text, x, y, width, lh, max) {
  linesFor(g, text, width, max).forEach((line, i) => g.fillText(line, x, y + i * lh));
}

