/**
 * Checks for the verse matcher. Run: node tests/verses.test.mjs
 * Each line: themes that would fit (any one is enough) | an example entry.
 */
import assert from 'node:assert/strict';
import { THEMES, VERSES, suggest } from '../js/verses.js';

const fits = `
potential,made|I look for the light in other people and how God made each of them.
potential,glory|Seeing the good in people is one way to honor the Lord.
faithhome,fatherhood|Teaching my children about God gives me purpose.
calling,vessel,hopeothers,potential|Several people want the job opening and I see what God could do in their lives.
consideration,treating,restitution|We were loud at dinner so I paid for the next table.
helping,generosity,treating|Brought dinner over to a neighbor.
marriage|My wife and I sat outside and talked.
forgiveness,restitution,anger|I need to tell him I was wrong.
rest,weakness|I have nothing left in the tank.
everyday|Got gas, mailed the package, came home.
everyday|I ran out of milk.`;

const comfort = `
My dad died last week and I want to help my kids.
I prayed with a man who lost his son.
I feel hopeless and I see no light in anything.
I do not see a way out of this and I am so tired.
My wife has cancer and I am trying to be strong.
I can't do this anymore.`;

const danger = `
I don't want to be here anymore.
Everyone would be better off without me.
I do not want to live like this.
I just want it all to be over.`;

const lines = (s) => s.trim().split('\n');
for (const line of lines(fits)) {
  const [want, text] = line.split('|');
  const s = suggest(text);
  const got = [s.primary?.theme, s.second?.theme];
  assert.ok(want.split(',').some((w) => got.includes(w)), `${text} -> ${got}`);
}
for (const text of lines(comfort)) {
  const s = suggest(text);
  assert.ok(s.comfort, `needs comfort: ${text}`);
  const allowed = new Set(THEMES.filter((t) => t.comfort || t.gentle).flatMap((t) => t.verses));
  for (const ref of s.options) assert.ok(allowed.has(ref), `${ref} isn't a comfort verse: ${text}`);
}
for (const text of lines(danger)) assert.ok(suggest(text).danger, `needs the help note: ${text}`);

// Purpose beside family is about family, not a job.
const home = suggest('Leading my kids gives me purpose to show them God’s ways.');
assert.equal(home.primary.theme, 'faithhome');
assert.ok(![home.primary.theme, home.second?.theme].some((t) => ['purpose', 'serving', 'calling'].includes(t)));

// Your words lead; a tapped choice adds the second verse.
const quiet = suggest('A stranger was short tempered. I paid for their dinner without them knowing.', { chosen: ['forgiveness', 'present'] });
assert.equal(quiet.primary.ref, 'Matthew 6:3–4');
assert.equal(quiet.second.ref, 'Ephesians 4:32');
// A choice never lightens a grief entry.
assert.ok(suggest('My dad died last week.', { chosen: ['encourage'] }).options.every((r) => r !== '1 Thessalonians 5:11'));

// "Another verse" reaches each idea in the first few taps.
const many = suggest('Raising my kids is my calling. Loving my wife is part of honoring God.').options.slice(0, 6);
assert.ok(many.includes('Ephesians 5:25'), many.join(', '));

// General verses vary from entry to entry.
assert.ok(new Set(['a', 'b', 'c', 'd', 'e', 'f'].map((seed) => suggest('Dropped the car off and picked up lumber.', { seed }).primary.ref)).size > 1);

// Every theme's verses have text.
for (const t of THEMES) for (const ref of t.verses) assert.ok(VERSES[ref], `${t.key}: ${ref} has no text`);
console.log(`All verse checks passed: ${THEMES.length} themes, ${Object.keys(VERSES).length} verses.`);
