/**
 * Tests for the event date helpers. Run with `npm test`.
 * Node runs the TypeScript directly, so this needs no test package.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dateRange,
  eventDates,
  eventTimes,
  eventTitle,
  eventWhen,
  isMultiDay,
  lastDay,
  longDate,
} from '../src/lib/event-format.ts';
import type { EventDetail } from '../src/lib/sanity.ts';

test('dateRange: same month', () => {
  assert.equal(dateRange('2026-12-11', '2026-12-12'), 'Fri–Sat, Dec 11–12');
  assert.equal(dateRange('2026-12-11', '2026-12-12', { year: true }), 'Fri–Sat, Dec 11–12, 2026');
});

test('dateRange: across months', () => {
  assert.equal(dateRange('2026-11-30', '2026-12-01'), 'Mon, Nov 30 – Tue, Dec 1');
  assert.equal(
    dateRange('2026-11-30', '2026-12-01', { year: true }),
    'Mon, Nov 30 – Tue, Dec 1, 2026'
  );
});

test('dateRange: across years always names both years', () => {
  const want = 'Thu, Dec 31, 2026 – Fri, Jan 1, 2027';
  assert.equal(dateRange('2026-12-31', '2027-01-01'), want);
  assert.equal(dateRange('2026-12-31', '2027-01-01', { year: true }), want);
});

test('isMultiDay and lastDay', () => {
  assert.equal(isMultiDay({ date: '2026-12-11' }), false);
  assert.equal(isMultiDay({ date: '2026-12-11', endDate: '2026-12-11' }), false);
  assert.equal(isMultiDay({ date: '2026-12-11', endDate: '2026-12-10' }), false);
  assert.equal(isMultiDay({ date: '2026-12-11', endDate: '2026-12-12' }), true);
  assert.equal(lastDay({ date: '2026-12-11' }), '2026-12-11');
  assert.equal(lastDay({ date: '2026-12-11', endDate: null }), '2026-12-11');
  assert.equal(lastDay({ date: '2026-12-11', endDate: '2026-12-12' }), '2026-12-12');
});

test('eventDates: one day uses the place-specific format', () => {
  assert.equal(eventDates({ date: '2026-12-11' }), 'Dec 11, 2026');
  assert.equal(eventDates({ date: '2026-12-11' }, { single: longDate }), 'Friday, December 11, 2026');
  // An end date on the same day is still one day.
  assert.equal(eventDates({ date: '2026-12-11', endDate: '2026-12-11' }), 'Dec 11, 2026');
  assert.equal(eventDates({ date: '2026-12-11', endDate: '2026-12-12' }), 'Fri–Sat, Dec 11–12, 2026');
  assert.equal(
    eventDates({ date: '2026-12-11', endDate: '2026-12-12' }, { year: false }),
    'Fri–Sat, Dec 11–12'
  );
});

test('eventTimes: one day and several days', () => {
  assert.equal(eventTimes({ date: '2026-12-11', startTime: '19:00', endTime: '21:30' }), '7pm–9:30pm');
  assert.equal(eventTimes({ date: '2026-12-11', startTime: '19:00' }), '7pm');
  assert.equal(eventTimes({ date: '2026-12-11' }), null);
  const two = { date: '2026-12-11', endDate: '2026-12-12' };
  assert.equal(eventTimes({ ...two, startTime: '18:00', endTime: '15:00' }), '6pm Fri – 3pm Sat');
  assert.equal(eventTimes({ ...two, startTime: '18:00' }), 'from 6pm Fri');
  assert.equal(eventTimes(two), null);
});

test('eventWhen joins dates and times', () => {
  assert.equal(eventWhen({ date: '2026-12-14', startTime: '19:30' }), 'Dec 14, 2026 · 7:30pm');
  assert.equal(
    eventWhen({ date: '2026-12-11', endDate: '2026-12-12', startTime: '18:00', endTime: '15:00' }),
    'Fri–Sat, Dec 11–12, 2026 · 6pm Fri – 3pm Sat'
  );
  assert.equal(eventWhen({ date: '2026-12-11', endDate: '2026-12-12' }), 'Fri–Sat, Dec 11–12, 2026');
});

test('eventTitle: the event title wins over the program name', () => {
  const base = { _id: 'e', date: '2026-12-11', slug: '2026-12-11' } satisfies Partial<EventDetail>;
  const program = { name: 'Retreats', slug: 'retreats' };
  assert.equal(eventTitle({ ...base, program }), 'Retreats');
  assert.equal(
    eventTitle({ ...base, program, titleOverride: 'Housemoot: Winter Mini-Retreat' }),
    'Housemoot: Winter Mini-Retreat'
  );
  assert.equal(eventTitle({ ...base, titleOverride: 'Book launch' }), 'Book launch');
  assert.equal(eventTitle({ ...base, program, titleOverride: '' }), 'Retreats');
  assert.equal(eventTitle(base), 'Event');
});
