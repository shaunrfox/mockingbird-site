/**
 * Signup rules the event page shares with the signup Worker. The Worker
 * refuses a signup on the same rules, so the two must stay in step.
 *
 * It has no imports, so the tests can run it on plain Node.
 */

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
