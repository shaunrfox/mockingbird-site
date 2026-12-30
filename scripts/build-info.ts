/**
 * Lets the daily scheduled build skip a deploy when nothing would change.
 *
 *   node scripts/build-info.ts write   After a build: writes build/client/build-info.json.
 *   node scripts/build-info.ts check   In the scheduled run: compares the live file with
 *                                      Sanity now, and sets the step output build=true|false.
 *
 * Pages are rendered from Sanity at build time. Between deploys only two things
 * change them: a publish in Sanity, or a date passing (an event moves from
 * Upcoming to Past, or ages out of the calendar feed). The file records a
 * fingerprint of the first and the next date of the second.
 *
 * It runs on plain Node, with no packages, so the check can run before `npm ci`.
 * The check never fails the job: if anything is missing or unreadable, it builds.
 *
 * When SANITY_READ_TOKEN is set, it reads Sanity with that token, as the build
 * does, so it keeps working once the dataset is private.
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { todayInAustin } from '../src/lib/today.ts';

export type BuildInfo = {
  /** A hash of every published document's id and revision. */
  fingerprint: string;
  /** The first day (in Austin, YYYY-MM-DD) on which a page changes without an edit. */
  nextChange: string | null;
  builtAt: string;
};

export type Decision = { build: boolean; reason: string };

const OUT = 'build/client/build-info.json';
const DAY = 864e5;
// scripts/build-ics.ts keeps a year of past events in the feed.
const FEED_DAYS = 365;

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

function env(name: string): string | undefined {
  return process.env[name] || undefined;
}

// Locally the Sanity ids live in .env.local. In CI they come from secrets.
if (!env('VITE_SANITY_PROJECT_ID')) {
  try {
    process.loadEnvFile('.env.local');
  } catch {
    // No file: the query below reports the missing id.
  }
}

async function query<T>(groq: string, params: Record<string, string> = {}): Promise<T> {
  const projectId = env('VITE_SANITY_PROJECT_ID');
  const dataset = env('VITE_SANITY_DATASET') ?? 'production';
  if (!projectId) throw new Error('VITE_SANITY_PROJECT_ID is not set.');
  const url = new URL(`https://${projectId}.api.sanity.io/v2024-01-01/data/query/${dataset}`);
  url.searchParams.set('query', groq);
  // Published documents only, as the site's own client reads them.
  url.searchParams.set('perspective', 'published');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(`$${k}`, JSON.stringify(v));
  const token = env('SANITY_READ_TOKEN');
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Sanity answered ${res.status}.`);
  return ((await res.json()) as { result: T }).result;
}

/**
 * Every published document, not only the types the pages query. A publish
 * anywhere bumps its _rev, and a delete removes its row. An edit to a type no
 * page reads costs one extra build, which is safe.
 *
 * Only ids without a dot count. Drafts and system documents have a dot in
 * their id. A public reader never sees them, but a token can, so this filter
 * gives the same fingerprint with or without a token.
 */
export async function fingerprint(): Promise<string> {
  const docs = await query<{ _id: string; _rev: string }[]>(
    `*[_id in path("*")] | order(_id asc) { _id, _rev }`
  );
  const hash = createHash('sha256');
  for (const d of docs) hash.update(`${d._id} ${d._rev}\n`);
  return `sha256:${hash.digest('hex')}`;
}

/**
 * The next day a page changes on its own. An event whose last day is D is
 * upcoming through D and past from D + 1. The last day is endDate for an
 * event over several days, and date for the rest. A past event leaves the
 * calendar feed once its first day is more than a year old.
 */
export async function nextChange(today: string): Promise<string | null> {
  const { soonest, oldestInFeed } = await query<{ soonest: string | null; oldestInFeed: string | null }>(
    `{
      "soonest": *[_type == "event" && coalesce(endDate, date) >= $today]
        | order(coalesce(endDate, date) asc)[0]{ "last": coalesce(endDate, date) }.last,
      "oldestInFeed": *[_type == "event" && date >= $cutoff && coalesce(endDate, date) < $today]
        | order(date asc)[0].date
    }`,
    { today, cutoff: addDays(today, -FEED_DAYS) }
  );
  const dates = [
    soonest ? addDays(soonest, 1) : null,
    oldestInFeed ? addDays(oldestInFeed, FEED_DAYS + 1) : null,
  ].filter((d): d is string => d !== null);
  return dates.length ? dates.sort()[0] : null;
}

function isBuildInfo(x: unknown): x is BuildInfo {
  const b = x as BuildInfo | null;
  return (
    typeof b === 'object' &&
    b !== null &&
    typeof b.fingerprint === 'string' &&
    (b.nextChange === null || typeof b.nextChange === 'string')
  );
}

/** The rule, kept apart from the network so it can be tested. */
export function decide(live: unknown, currentFingerprint: string, today: string): Decision {
  if (!isBuildInfo(live)) return { build: true, reason: 'The live build-info.json is missing or unreadable.' };
  if (live.fingerprint !== currentFingerprint) return { build: true, reason: 'Sanity content changed since the last deploy.' };
  if (live.nextChange && today >= live.nextChange) {
    return { build: true, reason: `A page changes on ${live.nextChange}, and that day has come.` };
  }
  return { build: false, reason: `Nothing changed since the last deploy. Next date change: ${live.nextChange ?? 'none'}.` };
}

async function fetchLive(url: string): Promise<unknown> {
  try {
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

async function write() {
  const today = todayInAustin();
  const info: BuildInfo = {
    fingerprint: await fingerprint(),
    nextChange: await nextChange(today),
    builtAt: new Date().toISOString(),
  };
  mkdirSync('build/client', { recursive: true });
  writeFileSync(OUT, JSON.stringify(info, null, 2) + '\n');
  console.log(`Wrote ${OUT}: next date change ${info.nextChange ?? 'none'}.`);
}

async function check() {
  const site = (env('SITE_URL') ?? 'https://mkbd.org').replace(/\/$/, '');
  const url = env('BUILD_INFO_URL') ?? `${site}/build-info.json`;
  let decision: Decision;
  try {
    decision = decide(await fetchLive(url), await fingerprint(), todayInAustin());
  } catch (e) {
    decision = { build: true, reason: `The check failed (${(e as Error).message}), so build anyway.` };
  }
  console.log(`${decision.build ? 'Build' : 'Skip'}: ${decision.reason}`);
  const out = env('GITHUB_OUTPUT');
  if (out) appendFileSync(out, `build=${decision.build}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const mode = process.argv[2];
  if (mode === 'write') {
    await write();
  } else if (mode === 'check') {
    await check();
  } else {
    console.error('Usage: node scripts/build-info.ts write|check');
    process.exit(2);
  }
}
