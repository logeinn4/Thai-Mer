import test from 'node:test';
import assert from 'node:assert/strict';
import { drawTime } from '../js/digits.js';

test('every numeral is different and the same width', () => {
  const all = [...'0123456789'].map((d) => drawTime(d));
  assert.equal(new Set(all.map((g) => g.path)).size, 10);
  assert.ok(all.every((g) => g.width === 6));
});

test('width stays the same as the seconds change', () => {
  assert.equal(drawTime('25:00').width, drawTime('11:11').width);
});
