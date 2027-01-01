/** Checks for handwriting strokes. Run: node --test tests */
import assert from 'node:assert/strict';
import { isInk, packStrokes, strokeHit, unpackStrokes } from '../js/ink.js';

const strokes = [{ w: 4.8, p: [10.5, 20.1, 10, 12.2, 25, 14, 900, 1500.7, 20] }, { w: 3.2, p: [5, 5, 10] }];
assert.deepEqual(unpackStrokes(JSON.parse(JSON.stringify(packStrokes(strokes)))), strokes);
assert.deepEqual(unpackStrokes(null), []);
const line = { w: 4, p: [0, 0, 10, 100, 0, 10] };
assert.ok(strokeHit(line, 50, 10, 16), 'hits between points');
assert.ok(!strokeHit(line, 50, 30, 16));
assert.ok(strokeHit(strokes[1], 10, 5, 16), 'hits a dot');
assert.ok(isInk('ink-abc') && !isInk('abc'));
