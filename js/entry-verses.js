/**
 * entry-verses.js
 * A verse (sometimes two) for each journal entry, chosen on this device by
 * the matcher in verses.js. Nothing is saved: the verse is worked out again
 * from the entry each time it's shown, so entries are stored exactly as before.
 *
 * Entries are read oldest first so that a verse isn't repeated on the next
 * few entries where there's another that fits. "Another verse" steps through the
 * other fitting verses for the rest of this visit.
 *
 * Today moments get the same block. Your own words (the headline and "Tell
 * more") are read first. A "How did I show up?" choice such as Apologised or
 * Got short adds a second verse, or the only one when the words say little.
 * Moments run in their own oldest-first order.
 */

import { listDays } from './store.js';
import { suggest, verseText } from './verses.js';
import { esc } from './dom.js';
import { momentKinds } from './content.js';
import { topicKeys } from './threads.js';

/**
 * The verse theme behind each "How did I show up?" choice, weightiest first.
 * Neutral and unknown choices add nothing.
 */
const KIND_THEMES = [
  ['apologised', 'forgiveness'], ['forgave', 'forgiveness'], ['short', 'anger'], ['frustrated', 'anger'],
  ['guarded', 'conflict'], ['fix', 'listening'], ['prayedfor', 'prayer'], ['prayed', 'prayer'],
  ['encouraged', 'encourage'], ['listened', 'listening'], ['distracted', 'present'], ['present', 'present'],
  ['space', 'listening'],
];

/** What the matcher reads for a moment: only your own words. */
function momentText(m) {
  return [m.text, m.note].filter((x) => x && String(x).trim()).join('. ');
}

function chosenThemes(m) {
  const kinds = momentKinds(m);
  return [...new Set(KIND_THEMES.filter(([k]) => kinds.includes(k)).map(([, theme]) => theme))];
}

/**
 * When the words alone don't decide it: the area an entry touches, as a verse theme.
 * Areas spotted by everyday words (home, work, time...) are left out on purpose.
 */
const AREA_THEMES = {
  stewardship: 'generosity', trust: 'trust', obey: 'trust', words: 'speech',
  friendship: 'fellowship',
  finances: 'generosity', leadership: 'serving', people: 'mentoring', encouragement: 'encourage',
  hospitality: 'hospitality', prayer: 'prayer', fruitful: 'perseverance', blessing: 'faithhome',
  gratitude: 'gratitude', forgiveness: 'forgiveness', joy: 'joy', hope: 'hopeothers', rest: 'rest',
};
/** ...or who a moment was with. */
const WHO_THEMES = { Wife: 'marriage', Boys: 'fatherhood', Team: 'serving' };

const areaHints = (text) => topicKeys(text).map((k) => AREA_THEMES[k]).filter(Boolean);

const SOURCES = {
  entries: {
    items: (day) => day.entries.filter((e) => e.text.trim()),
    text: (e) => `${e.title || ''}. ${e.text}`,
    hints: (e, text) => areaHints(text),
  },
  moments: {
    items: (day) => day.moments,
    text: momentText,
    chosen: chosenThemes,
    hints: (m, text) => [WHO_THEMES[m.who], ...areaHints(text)].filter(Boolean),
  },
};

const cache = new Map();   // "id|changed|avoid" -> suggestion
const offsets = new Map(); // entry id -> how many times "Another verse" was tapped
const orders = { entries: { key: '', avoid: new Map() }, moments: { key: '', avoid: new Map() } };

/** How many entries back a verse is kept from coming up again. */
const RECENT = 6;

/** The verses on the few items before each one, so they can be avoided. */
function avoidFor(id, type) {
  const all = [];
  for (const day of listDays()) all.push(...SOURCES[type].items(day));
  all.sort((a, b) => String(a.at).localeCompare(String(b.at)));
  const key = all.map((e) => `${e.id}:${e.changed || ''}`).join('|');
  if (key !== orders[type].key) {
    const avoid = new Map();
    const recent = [];
    for (const e of all) {
      const before = recent.flat();
      avoid.set(e.id, before);
      const s = suggestionFor(e, before, type);
      recent.push([s.primary?.ref, s.second?.ref].filter(Boolean));
      if (recent.length > RECENT) recent.shift();
    }
    orders[type] = { key, avoid };
  }
  return orders[type].avoid.get(id) || [];
}

function suggestionFor(entry, avoid, type = 'entries') {
  const text = SOURCES[type].text(entry);
  const k = `${type}|${entry.id}|${type === 'moments' ? momentKinds(entry).join('+') : ''}|${entry.changed || text.length}|${avoid.join(',')}`;
  if (!cache.has(k)) {
    if (cache.size > 2000) cache.clear();
    cache.set(k, suggest(text, {
      context: 'journal', avoid, seed: entry.id, hints: SOURCES[type].hints(entry, text), chosen: SOURCES[type].chosen?.(entry) || [],
    }));
  }
  return cache.get(k);
}

/**
 * The verses to show for an entry (or, with type 'moments', a Today moment):
 * { primary, second, comfort, danger, fallback } or null.
 */
export function entryVerses(entry, type = 'entries') {
  if (!entry?.text?.trim()) return null;
  const s = suggestionFor(entry, avoidFor(entry.id, type), type);
  if (!s.primary) return null;
  const step = offsets.get(entry.id) || 0;
  if (!step || s.options.length < 2) return s;
  const i = s.options.indexOf(s.primary.ref);
  const ref = s.options[(Math.max(i, 0) + step) % s.options.length];
  return { ...s, primary: { ...s.primary, ref, cycled: ref !== s.primary.ref } };
}

/** Step to the next fitting verse for this entry. */
export function anotherEntryVerse(id) {
  offsets.set(id, (offsets.get(id) || 0) + 1);
}

function figure(ref) {
  return `
    <figure class="verse entry-verse">
      <blockquote><p>${esc(verseText(ref))}</p></blockquote>
      <figcaption>${esc(ref)} <span class="muted">(NIV)</span></figcaption>
    </figure>`;
}

function quoteWords(words) {
  return words.slice(0, 2).map((w) => `“${w}”`).join(' and ');
}

/** The verse block shown inside an unfolded entry (empty when there's no verse). */
export function entryVerseBlock(entry, type = 'entries') {
  const v = entryVerses(entry, type);
  if (!v) return '';
  const p = v.primary;
  let why;
  if (v.comfort) why = p.note; // in grief, don't quote the hard words back
  else if (v.fallback) why = 'A gentle word for today.';
  else if (p.hinted) why = `A verse about ${p.label}. ${p.note}`;
  else if (p.cycled) why = `Another verse for what you ${type === 'moments' ? 'noted' : 'wrote'}.`;
  else why = `This sounds like ${p.label}${p.matched.length ? ` (you wrote ${quoteWords(p.matched)})` : ''}. ${p.note}`;
  const s = v.second;
  return `
    <div class="entry-verses" data-entry-verses="${esc(entry.id)}" data-verse-type="${type}" tabindex="-1">
      ${figure(p.ref)}
      <p class="entry-why">${esc(why)}</p>
      ${s ? `
        <p class="entry-and">And for ${esc(s.label)}${s.matched.length ? ` (${esc(quoteWords(s.matched))})` : ''}:</p>
        ${figure(s.ref)}` : ''}
      ${v.danger ? `<p class="verse-help" role="note">If you’re thinking about ending your life or might hurt yourself,
        please reach out now to someone you trust or your local emergency number. In the US you can call or text 988.</p>` : ''}
      <button type="button" class="btn btn-quiet btn-verse" data-another-verse="${esc(entry.id)}"
        aria-label="Another verse for this ${type === 'moments' ? 'moment' : 'entry'}">Another verse</button>
    </div>`;
}

/**
 * A moment's verse block, folded under "A verse for this moment" (open on
 * Today, closed in the Journal so past days stay easy to skim).
 */
export function momentVerseFold(m, open = false) {
  const block = entryVerseBlock(m, 'moments');
  if (!block) return '';
  return `
    <details class="moment-verse"${open ? ' open' : ''}>
      <summary>A verse for this moment</summary>
      ${block}
    </details>`;
}
