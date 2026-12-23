/**
 * Events happen in Austin, so "today" is the calendar date in Austin, not in
 * UTC. From 6pm (7pm in winter) Austin time UTC is already on the next day,
 * and a UTC date would move tonight's event to Past while it is still on.
 *
 * Every place that splits upcoming from past uses this: the $today query
 * param, the event page, the calendar feed, and the build check. The signup
 * Worker uses the same rule.
 *
 * It has no imports, so the build scripts can run it on plain Node.
 */
export const AUSTIN_TIME_ZONE = 'America/Chicago';

/** Today in Austin as YYYY-MM-DD, the same shape the CMS stores dates in. */
export function todayInAustin(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: AUSTIN_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}
