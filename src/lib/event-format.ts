import type { EventDetail } from './sanity';

/**
 * Formatting shared by the event page and its two routes. It lives apart from
 * the component so that file exports a component and nothing else.
 */

/** An event's own title wins. A program date without one takes the program name. */
export function eventTitle(e: EventDetail): string {
  return e.titleOverride || e.program?.name || 'Event';
}

/** Noon, so no time zone can move the date to the day before or after. */
const at = (date: string) => new Date(`${date}T12:00:00`);
const fmt = (date: string, options: Intl.DateTimeFormatOptions) =>
  at(date).toLocaleDateString('en-US', options);
const weekday = (date: string) => fmt(date, { weekday: 'short' });

type Dated = { date: string; endDate?: string | null; startTime?: string; endTime?: string };

/** True when an event has a last day after its first. */
export function isMultiDay(e: Dated): e is Dated & { endDate: string } {
  return Boolean(e.endDate && e.endDate > e.date);
}

/** The day an event ends. It counts as upcoming until this day is over. */
export function lastDay(e: Dated): string {
  return isMultiDay(e) ? e.endDate : e.date;
}

/**
 * The days of a multi-day event, on one line.
 *   Same month:    "Fri–Sat, Dec 11–12"
 *   Across months: "Mon, Nov 30 – Tue, Dec 1"
 *   Across years:  "Thu, Dec 31, 2026 – Fri, Jan 1, 2027" (always with years)
 * `year` adds ", 2026" to the first two.
 */
export function dateRange(start: string, end: string, { year = false } = {}): string {
  const s = at(start);
  const e = at(end);
  if (s.getFullYear() !== e.getFullYear()) {
    const full = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' } as const;
    return `${fmt(start, full)} – ${fmt(end, full)}`;
  }
  const y = year ? `, ${s.getFullYear()}` : '';
  if (s.getMonth() === e.getMonth()) {
    return `${weekday(start)}–${weekday(end)}, ${fmt(start, { month: 'short' })} ${s.getDate()}–${e.getDate()}${y}`;
  }
  const day = { weekday: 'short', month: 'short', day: 'numeric' } as const;
  return `${fmt(start, day)} – ${fmt(end, day)}${y}`;
}

type WhenOptions = {
  /** How a one-day event's date reads in this place. */
  single?: (date: string) => string;
  /** Whether a multi-day range carries the year. */
  year?: boolean;
};

/** The date part of an event's "when": one day as `single` formats it, or a range. */
export function eventDates(e: Dated, { single = shortDate, year = true }: WhenOptions = {}): string {
  return isMultiDay(e) ? dateRange(e.date, e.endDate, { year }) : single(e.date);
}

/**
 * The time part. One day: "7pm–9pm". Over several days the start and end
 * fall on different days, so each names its day: "6pm Fri – 3pm Sat".
 */
export function eventTimes(e: Dated): string | null {
  if (!isMultiDay(e)) return timeRange(e.startTime, e.endTime);
  const s = clock(e.startTime);
  const end = clock(e.endTime);
  if (!s) return null;
  return end
    ? `${s} ${weekday(e.date)} – ${end} ${weekday(e.endDate)}`
    : `from ${s} ${weekday(e.date)}`;
}

/** Date and time together: "Dec 11, 2026 · 7pm", or "Fri–Sat, Dec 11–12, 2026 · 6pm Fri – 3pm Sat". */
export function eventWhen(e: Dated, options: WhenOptions = {}): string {
  const time = eventTimes(e);
  const dates = eventDates(e, options);
  return time ? `${dates} · ${time}` : dates;
}

export function longDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/** 24-hour "19:30" as the "7:30pm" a person reads off the page. */
export function clock(t?: string): string | null {
  if (!t) return null;
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'pm' : 'am';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hour}:${String(m).padStart(2, '0')}${suffix}` : `${hour}${suffix}`;
}

/** "7pm–9pm", "7pm", or null. */
export function timeRange(start?: string, end?: string): string | null {
  const s = clock(start);
  const e = clock(end);
  return s ? (e ? `${s}–${e}` : s) : null;
}

/** "Sep 12, 2026", the date line on an event card. */
export function shortDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** { month: "SEP", day: "12" } for the date badge. */
export function badgeDate(date: string): { month: string; day: string } {
  const d = new Date(`${date}T12:00:00`);
  return {
    month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: String(d.getDate()),
  };
}

export function eventMeta(e: EventDetail | undefined) {
  if (!e) return [{ title: 'Mockingbird Arts' }];
  const when = eventDates(e, {
    single: (d) => fmt(d, { month: 'long', day: 'numeric', year: 'numeric' }),
  });
  const title = eventTitle(e);
  return [
    { title: `${title}, ${when} · Mockingbird Arts` },
    { name: 'description', content: e.descriptionText || e.program?.shortDescription || '' },
    { property: 'og:title', content: `${title} · ${when}` },
  ];
}
