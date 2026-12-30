/**
 * Tests for the signup rules in src/lib/signups.ts. Run with `npm test`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { msUntilClose, ONE_OFF_FIELDS, signupFields, signupsClosed } from '../src/lib/signups.ts';

const at = (iso: string) => new Date(iso);

// What the CMS stores for "Signups close: Dec 22, 2026, 5:00pm" picked in Austin.
const CLOSES = '2026-12-22T23:00:00.000Z';

test('signupsClosed: open with no close time', () => {
  assert.equal(signupsClosed(undefined, at('2030-01-01T00:00:00Z')), false);
  assert.equal(signupsClosed(null, at('2030-01-01T00:00:00Z')), false);
  assert.equal(signupsClosed('', at('2030-01-01T00:00:00Z')), false);
});

test('signupsClosed: open before the close time, closed after it', () => {
  assert.equal(signupsClosed(CLOSES, at('2026-12-22T22:59:59Z')), false);
  assert.equal(signupsClosed(CLOSES, at('2026-12-22T23:00:01Z')), true);
});

test('signupsClosed: still open at the exact close time, as in the Worker', () => {
  // The Worker refuses only when the close time is strictly before now.
  assert.equal(signupsClosed(CLOSES, at(CLOSES)), false);
});

test('signupsClosed: compares instants, so a close in the Austin evening is not moved a day', () => {
  // 5pm Dec 22 in Austin is 23:00 UTC. At 4pm in Austin (22:00 UTC) it is
  // open. At 6pm in Austin (00:00 UTC on Dec 23) it is closed.
  assert.equal(signupsClosed(CLOSES, at('2026-12-22T22:00:00Z')), false);
  assert.equal(signupsClosed(CLOSES, at('2026-12-23T00:00:00Z')), true);
});

test('signupsClosed: reads a time with an offset the same as its UTC form', () => {
  assert.equal(signupsClosed('2026-12-22T17:00:00-06:00', at('2026-12-22T22:59:59Z')), false);
  assert.equal(signupsClosed('2026-12-22T17:00:00-06:00', at('2026-12-22T23:00:01Z')), true);
});

test('signupsClosed: an unreadable value leaves signups open, as in the Worker', () => {
  assert.equal(signupsClosed('not a date', at('2030-01-01T00:00:00Z')), false);
});

test('signupFields: a one-off asks for a name and an email address', () => {
  const fields = signupFields({});
  assert.deepEqual(
    fields.map((f) => [f.name, f.label, f.type, f.required]),
    [
      ['full_name', 'Your name', 'text', true],
      ['email', 'Email address', 'email', true],
    ]
  );
  assert.equal(fields, ONE_OFF_FIELDS);
  assert.equal(signupFields({ program: null }), ONE_OFF_FIELDS);
});

test('signupFields: a program date uses the program form, even an empty one', () => {
  const programFields = [{ _key: 'a', name: 'phone', label: 'Phone', type: 'phone' as const }];
  assert.equal(signupFields({ program: { registration: { fields: programFields } } }), programFields);
  assert.deepEqual(signupFields({ program: {} }), []);
  assert.deepEqual(signupFields({ program: { registration: {} } }), []);
});

test('msUntilClose: the time left when the close is ahead and within one timer', () => {
  assert.equal(msUntilClose(CLOSES, at('2026-12-22T22:59:00Z')), 60_000);
});

test('msUntilClose: null when there is nothing to watch', () => {
  assert.equal(msUntilClose(undefined, at('2026-12-22T22:59:00Z')), null);
  assert.equal(msUntilClose('nope', at('2026-12-22T22:59:00Z')), null);
  assert.equal(msUntilClose(CLOSES, at(CLOSES)), null);
  assert.equal(msUntilClose(CLOSES, at('2026-12-23T00:00:00Z')), null);
  // More than about 24.8 days ahead: too far for one timer.
  assert.equal(msUntilClose(CLOSES, at('2026-11-01T00:00:00Z')), null);
});
