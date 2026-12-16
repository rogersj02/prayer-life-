/**
 * counsel.js
 * Looks over recent entries for things that may be worth bringing to
 * counseling (hurt, distance, feeling unseen or helpless, frustration),
 * and for "fruit" worth celebrating there (closeness, laughter, teamwork,
 * feeling respected or supported).
 *
 * The built-in words are deliberately general, because this code is public.
 * Your own words (Your year → For counseling) are saved, encrypted,
 * with your journal, and are added to these.
 */

import { findWords } from './verses.js';
import { DRIVERS, MOMENT_KINDS, REPAIR_STATUS } from './content.js';

/** Signs something may be worth talking through. */
export const STRUGGLE_WORDS = [
  'shut out', 'shut me out', 'shut down', 'pushed away', 'push me away', 'pull away', 'pulling away', 'withdr',
  'distance', 'distant', 'disconnect', 'unseen', 'not seen', 'invisible', 'unnoticed', 'not enough', 'disrespect',
  'not respected', 'helpless', 'powerless', 'cant fix', 'give up', 'giving up', 'resign', 'resent', 'bitter',
  'lonely', 'alone', 'isolat', 'reject', 'hurt', 'ache', 'argument', 'argu', 'fight', 'fought', 'tension',
  'silent treatment', 'criticis', 'criticiz', 'frustrat', 'angry', 'anger', 'snapped', 'short with', 'numb',
  'stuck', 'hopeless', 'cold shoulder', 'brushed off', 'dismissed', 'ignored', 'misunderstood', 'defensive',
];

/** Signs of fruit: something good growing in your relationships. */
export const FRUIT_WORDS = [
  'closeness', 'felt close', 'closer', 'connected', 'laughed', 'laughs', 'laughing', 'respected', 'supported',
  'teamwork', 'team effort', 'date night', 'thanked me', 'appreciated', 'felt loved', 'felt seen', 'held hands',
  'hug', 'reconnect', 'forgave', 'apologised', 'apologized', 'opened up', 'listened to me', 'on board',
  'backed me', 'proud of', 'grateful for her', 'grateful for him', 'grateful for them', 'great day together',
];

/** Words that show an entry is about home and close relationships (for fruit). */
const RELATION_WORDS = [
  'wife', 'husband', 'marriage', 'married', 'family', 'boys', 'kids', 'son', 'sons', 'together', 'home',
  'dinner', 'date', 'we', 'us', 'our',
];

const CLOSED_TONES = new Set(Object.keys(MOMENT_KINDS).filter((k) => MOMENT_KINDS[k].tone === 'closed'));
const CLOSE_PEOPLE = new Set(['Wife', 'Family', 'Boys']);

/**
 * Sort recent entries into { struggles, fruit }, newest first.
 * Each item is the entry plus `words` (what flagged it).
 * @param {Array} entries  from threads.collectEntries
 * @param {{ words: string[], fruitWords: string[], brought: string[] }} counsel
 */
export function counselSignals(entries, counsel) {
  const struggleWords = [...STRUGGLE_WORDS, ...counsel.words];
  const fruitWords = [...FRUIT_WORDS, ...counsel.fruitWords];
  const struggles = [];
  const fruit = [];
  for (const e of entries) {
    if (e.kind === 'prayer' || e.kind === 'work') continue;
    if (e.kind === 'repent') {
      // Still open: worth bringing. Made right: fruit of growth worth naming.
      const words = [REPAIR_STATUS[e.status].toLowerCase(), ...e.drivers.map((d) => DRIVERS[d].toLowerCase())];
      const item = { ...e, brought: counsel.brought.includes(e.id), words };
      if (e.status === 'open') struggles.push({ ...item, group: 'worth bringing' });
      else if (e.status === 'repaired') fruit.push({ ...item, group: 'fruit to celebrate' });
      continue;
    }
    const hard = findWords(struggleWords, e.text);
    if (e.kind === 'moment' && CLOSE_PEOPLE.has(e.who)) {
      for (const k of e.showedUpAll || [e.showedUp]) {
        if (CLOSED_TONES.has(k)) hard.push(MOMENT_KINDS[k].short.toLowerCase());
      }
    }
    const good = findWords(fruitWords, e.text);
    const close = (e.kind === 'moment' && CLOSE_PEOPLE.has(e.who))
      || findWords(RELATION_WORDS, e.text).length > 0;
    const item = { ...e, brought: counsel.brought.includes(e.id) };
    if (hard.length) struggles.push({ ...item, group: 'worth bringing', words: [...new Set(hard)] });
    else if (good.length && close) fruit.push({ ...item, group: 'fruit to celebrate', words: good });
  }
  const newest = (a, b) => String(b.at).localeCompare(String(a.at));
  return { struggles: struggles.sort(newest), fruit: fruit.sort(newest) };
}

/** Plain text to paste into the Counseling Themes page. */
export function counselText(item, kindLabel, dateLabel) {
  const head = [`${dateLabel} (${kindLabel})`];
  if (item.who) head.push(`With: ${item.who}`);
  if (item.prompt) head.push(item.prompt);
  if (item.kind === 'moment' && item.showedUpAll?.length) {
    head.push(`How I showed up: ${item.showedUpAll.map((k) => MOMENT_KINDS[k]?.short).filter(Boolean).join(', ')}`);
  }
  return [...head, item.text.trim(), '', `(From Safe and Seen · ${item.date} · ${item.group})`].join('\n');
}
