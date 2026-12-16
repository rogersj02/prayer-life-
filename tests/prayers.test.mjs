/** Checks that morning prayers take turns, and that your own sync safely. Run: node tests/prayers.test.mjs */
import assert from 'node:assert/strict';

let mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
const RealDate = Date;
let now = new RealDate('2026-12-17T08:00:00').getTime();
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } };
const at = (d) => { now = new RealDate(`${d}T08:00:00`).getTime(); };
let n = 0;
const device = async (saved = {}) => { mem = saved; return import(`../js/store.js?d=${n++}`); };
const run = (S, first, count) => Array.from({ length: count }, (_, i) => S.prayerForDay(`2026-12-${first + i}`).name);

const A = await device();
assert.deepEqual(run(A, 16, 4), ['Yielding Prayer', 'Suscipe', 'Yielding Prayer', 'Suscipe']);

// Added today: today's prayer stays, the new ones come next in the order added, then the rest.
const one = A.addMyPrayer({ name: 'One', text: 'Line a\nLine b\n\nSecond part' });
now += 1; A.addMyPrayer({ name: 'Two', text: 'x' });
assert.deepEqual(run(A, 17, 6), ['Suscipe', 'One', 'Two', 'Yielding Prayer', 'Suscipe', 'One']);
assert.deepEqual(A.listMorningPrayers()[2].stanzas, ['Line a\nLine b', 'Second part']);

// A past day keeps the prayer that was really prayed.
A.setPrayed('2026-12-17', true);
assert.equal(A.prayedName(A.getDay('2026-12-17')), 'Suscipe');
assert.equal(A.prayedName({ prayed: true }), 'Yielding Prayer');

// Another device that added its own before syncing: nothing is lost, both agree.
const B = await device();
now += 1; B.addMyPrayer({ name: 'From B', text: 'b' });
B.mergeSnapshot(JSON.parse(JSON.stringify(A.syncSnapshot())));
A.mergeSnapshot(JSON.parse(JSON.stringify(B.syncSnapshot())));
assert.equal(A.listMorningPrayers().length, 5);
assert.deepEqual(run(A, 17, 8), run(B, 17, 8));
assert.equal(new Set(run(A, 17, 5)).size, 5);
assert.equal(B.prayedName(B.getDay('2026-12-17')), 'Suscipe');

// An older copy without these fields changes nothing.
const old = JSON.parse(JSON.stringify(A.syncSnapshot()));
for (const k of ['myPrayers', 'myPrayersRemoved', 'rotation']) delete old[k];
const before = JSON.stringify(A.syncSnapshot());
A.mergeSnapshot(old);
assert.equal(JSON.stringify(A.syncSnapshot()), before);

// Deleting reaches the other device; resting and bringing back work; never zero.
at('2026-12-18');
assert.ok(A.removeMyPrayer(one.id));
B.mergeSnapshot(JSON.parse(JSON.stringify(A.syncSnapshot())));
assert.ok(!B.listMorningPrayers().some((p) => p.name === 'One'));
for (const p of B.listMorningPrayers().slice(1)) assert.ok(B.setPrayerOn(p.id, false));
assert.deepEqual(run(B, 18, 3), Array(3).fill('Yielding Prayer'));
assert.equal(B.setPrayerOn('yielding', false), false);
assert.ok(B.setPrayerOn('suscipe', true));
assert.deepEqual(run(B, 18, 3), ['Yielding Prayer', 'Suscipe', 'Yielding Prayer']);

// A backup brings them back on a new phone, and a reload keeps them.
const C = await device();
C.importJSON(A.exportJSON());
assert.equal(C.listMorningPrayers().length, 4);
const D = await device({ ...mem });
assert.deepEqual(run(D, 18, 6), run(C, 18, 6));
console.log('All morning prayer checks passed.');
