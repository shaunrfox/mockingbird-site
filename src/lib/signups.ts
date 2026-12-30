/**
 * Signup rules the event page shares with the signup Worker. The Worker
 * refuses a signup on the same rules, so the two must stay in step.
 *
 * It imports only types, so the tests can run it on plain Node.
 */
import type { RegistrationField } from './sanity';

/**
 * True once the "Signups close" time has passed.
 *
 * The CMS stores it as a date-time with its time zone (an instant, not a
 * calendar date), so the check compares instants and needs no Austin
 * conversion. The editor picks the time in their own time zone, which is
 * Austin's. An empty or unreadable value never closes signups, as in the
 * Worker.
 */
export function signupsClosed(
  registrationCloses: string | null | undefined,
  now: Date = new Date()
): boolean {
  if (!registrationCloses) return false;
  const closes = Date.parse(registrationCloses);
  if (Number.isNaN(closes)) return false;
  return closes < now.getTime();
}

/**
 * The questions a one-off asks. A one-off has no program to hold a form, so
 * it asks for a name and an email address.
 */
export const ONE_OFF_FIELDS: RegistrationField[] = [
  { _key: 'one-off-full-name', name: 'full_name', label: 'Your name', type: 'text', required: true },
  { _key: 'one-off-email', name: 'email', label: 'Email address', type: 'email', required: true },
];

/** The form for an event: its program's questions, or the one-off questions. */
export function signupFields(e: {
  program?: { registration?: { fields?: RegistrationField[] } } | null;
}): RegistrationField[] {
  if (!e.program) return ONE_OFF_FIELDS;
  return e.program.registration?.fields ?? [];
}

/**
 * How long until signups close, in milliseconds, when the page should
 * watch for it: the close is ahead, and near enough for one browser timer
 * (setTimeout holds up to about 24.8 days). Otherwise null.
 */
export function msUntilClose(
  registrationCloses: string | null | undefined,
  now: Date = new Date()
): number | null {
  if (!registrationCloses) return null;
  const closes = Date.parse(registrationCloses);
  if (Number.isNaN(closes)) return null;
  const ms = closes - now.getTime();
  return ms > 0 && ms <= MAX_TIMER_MS ? ms : null;
}

const MAX_TIMER_MS = 2 ** 31 - 1;
