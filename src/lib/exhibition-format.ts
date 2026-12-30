import type { ExhibitionCard } from './sanity';

const day = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

/** "November 11 – November 22, 2026", or just the one day when it is one day. */
export function exhibitionDates(e: Pick<ExhibitionCard, 'startDate' | 'endDate'>): string {
  if (!e.endDate || e.endDate === e.startDate) return day(e.startDate);
  return `${day(e.startDate)} – ${day(e.endDate)}`;
}

const parts = (d: string) => {
  const date = new Date(`${d}T12:00:00`);
  return { month: date.toLocaleDateString('en-US', { month: 'short' }), day: date.getDate() };
};

/**
 * "Nov 11–19", "Nov 30–Dec 3", or "Mar 1" for one day. The archive groups
 * shows by year, so the year is left out.
 */
export function exhibitionShortDates(e: Pick<ExhibitionCard, 'startDate' | 'endDate'>): string {
  const a = parts(e.startDate);
  if (!e.endDate || e.endDate === e.startDate) return `${a.month} ${a.day}`;
  const b = parts(e.endDate);
  return a.month === b.month ? `${a.month} ${a.day}–${b.day}` : `${a.month} ${a.day}–${b.month} ${b.day}`;
}

/** The year a show opened, for the archive's year groups. */
export const exhibitionYear = (e: Pick<ExhibitionCard, 'startDate'>) => e.startDate.slice(0, 4);
