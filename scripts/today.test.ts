/**
 * Tests for todayInAustin. Run with `npm test`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { todayInAustin } from '../src/lib/today.ts';

const at = (iso: string) => new Date(iso);

test('todayInAustin: a UTC evening is still the previous day in Austin (winter, UTC-6)', () => {
  // 9pm on Dec 21 in Austin. UTC is already on Dec 22.
  assert.equal(todayInAustin(at('2026-12-22T03:00:00Z')), '2026-12-21');
});

test('todayInAustin: a UTC evening is still the previous day in Austin (summer, UTC-5)', () => {
  // 11:30pm on Jul 3 in Austin. UTC is already on Jul 4.
  assert.equal(todayInAustin(at('2026-07-04T04:30:00Z')), '2026-07-03');
});

test('todayInAustin: the date turns at midnight in Austin', () => {
  assert.equal(todayInAustin(at('2026-12-22T05:59:59Z')), '2026-12-21');
  assert.equal(todayInAustin(at('2026-12-22T06:00:00Z')), '2026-12-22');
  assert.equal(todayInAustin(at('2026-07-04T04:59:59Z')), '2026-07-03');
  assert.equal(todayInAustin(at('2026-07-04T05:00:00Z')), '2026-07-04');
});

test('todayInAustin: the daily scheduled build (06:15 UTC) sees the new Austin day', () => {
  assert.equal(todayInAustin(at('2026-12-22T06:15:00Z')), '2026-12-22');
  assert.equal(todayInAustin(at('2026-07-04T06:15:00Z')), '2026-07-04');
});

test('todayInAustin: daytime is the same date as UTC', () => {
  assert.equal(todayInAustin(at('2026-12-21T18:00:00Z')), '2026-12-21');
});

test('todayInAustin: across a year end', () => {
  // 10pm on Dec 31 in Austin.
  assert.equal(todayInAustin(at('2027-01-01T04:00:00Z')), '2026-12-31');
});

test('todayInAustin: the format is YYYY-MM-DD with zero padding', () => {
  assert.match(todayInAustin(at('2026-03-05T18:00:00Z')), /^2026-03-05$/);
  assert.match(todayInAustin(), /^\d{4}-\d{2}-\d{2}$/);
});
