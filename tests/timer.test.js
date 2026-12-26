import test from 'node:test';
import assert from 'node:assert/strict';
import { Timer, clampSeconds, formatTime, MAX_SECONDS } from '../js/timer.js';

const clock = (start = 0) => {
  const now = () => now.t;
  now.t = start;
  return now;
};

test('counts down from a deadline, even after a long gap', () => {
  const now = clock();
  const t = new Timer(60, now);
  t.start();
  now.t = 45_000;
  assert.equal(t.leftMs, 15_000);
  assert.equal(t.tick(), false);
  now.t = 500_000;
  assert.equal(t.tick(), true);
  assert.equal(t.tick(), false, 'finishes only once');
  assert.equal(t.state, 'done');
  assert.equal(t.leftMs, 0);
});

test('time does not pass while paused', () => {
  const now = clock();
  const t = new Timer(60, now);
  t.start();
  now.t = 10_000;
  t.pause();
  now.t = 90_000;
  assert.equal(t.leftMs, 50_000);
  t.start();
  now.t = 100_000;
  assert.equal(t.leftMs, 40_000);
});

test('starting again after the end runs the full time', () => {
  const now = clock();
  const t = new Timer(5, now);
  t.start();
  now.t = 5_000;
  t.tick();
  t.start();
  assert.equal(t.leftMs, 5_000);
  assert.equal(t.state, 'running');
});

test('extend runs only the extra time', () => {
  const now = clock();
  const t = new Timer(5, now);
  t.extend(300);
  assert.equal(t.leftMs, 300_000);
  assert.equal(t.state, 'running');
});

test('durations are kept in range', () => {
  assert.equal(clampSeconds(0), 1);
  assert.equal(clampSeconds(-4), 1);
  assert.equal(clampSeconds(1e9), MAX_SECONDS);
  assert.equal(clampSeconds('abc'), 60);
});

test('formats time', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(1), '00:01');
  assert.equal(formatTime(1_500_000), '25:00');
  assert.equal(formatTime(3_600_000), '1:00:00');
  assert.equal(formatTime(5_025_000), '1:23:45');
});
