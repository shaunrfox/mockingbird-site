/**
 * Tests for readWorkerReply in src/lib/worker-reply.ts. Run with `npm test`.
 * Each reply below is one the signup Worker sends.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FALLBACK_ERROR, readWorkerReply } from '../src/lib/worker-reply.ts';

const FIELDS = ['full_name', 'email'];

test('readWorkerReply: success keeps the Worker message', () => {
  assert.deepEqual(
    readWorkerReply({ success: true, message: "You're signed up. Check your email." }, FIELDS),
    { ok: true, message: "You're signed up. Check your email." }
  );
});

test('readWorkerReply: success without a message uses the default', () => {
  assert.deepEqual(readWorkerReply({ success: true }, FIELDS), { ok: true, message: "You're signed up." });
});

test('readWorkerReply: a full event shows the Worker message', () => {
  assert.deepEqual(readWorkerReply({ success: false, message: 'Sorry, this event is full.' }, FIELDS), {
    ok: false,
    message: 'Sorry, this event is full.',
    fieldErrors: {},
    turnstileError: undefined,
  });
});

test('readWorkerReply: field errors sit beside their fields, with no message under the form', () => {
  const r = readWorkerReply(
    { success: false, errors: { full_name: 'Your name is required', email: 'Invalid email address' } },
    FIELDS
  );
  assert.deepEqual(r, {
    ok: false,
    message: '',
    fieldErrors: { full_name: 'Your name is required', email: 'Invalid email address' },
    turnstileError: undefined,
  });
});

test('readWorkerReply: the verification error goes beside the check', () => {
  const r = readWorkerReply({ success: false, errors: { turnstile: 'Verification required' } }, FIELDS);
  assert.deepEqual(r, { ok: false, message: '', fieldErrors: {}, turnstileError: 'Verification required' });
});

test('readWorkerReply: an error for a field not on the form joins the message', () => {
  const r = readWorkerReply({ success: false, errors: { phone: 'Phone is required' } }, FIELDS);
  assert.equal(r.ok, false);
  assert.equal(r.message, 'Phone is required');
});

test('readWorkerReply: the fallback appears only when the Worker gives nothing to show', () => {
  for (const body of [null, 'Bad Gateway', {}, { success: false }, { success: false, message: '  ' }, { success: false, errors: { email: '' } }]) {
    const r = readWorkerReply(body, FIELDS);
    assert.equal(r.ok, false);
    assert.equal(r.message, FALLBACK_ERROR, JSON.stringify(body));
  }
});

// The interest form on a program page posts to /interest with these fields.
const INTEREST_FIELDS = ['full_name', 'email', 'message'];

test('readWorkerReply: the interest form shows its own default thanks', () => {
  assert.deepEqual(
    readWorkerReply({ success: true }, INTEREST_FIELDS, "Thanks. We'll let you know when Maker Mondays meets next."),
    { ok: true, message: "Thanks. We'll let you know when Maker Mondays meets next." }
  );
});

test('readWorkerReply: a message error sits beside the message field', () => {
  assert.deepEqual(
    readWorkerReply(
      { success: false, errors: { message: 'Please keep the message under 5000 characters' } },
      INTEREST_FIELDS
    ),
    {
      ok: false,
      message: '',
      fieldErrors: { message: 'Please keep the message under 5000 characters' },
      turnstileError: undefined,
    }
  );
});
