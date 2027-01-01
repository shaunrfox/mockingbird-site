import { createClient } from '@sanity/client';

// The project id is public — it ships in the browser bundle either way.
// It lives in .env.local so it is not hardcoded per environment.
// At build time this runs in Node (react-router.config.ts), where only
// process.env holds the values. The browser has no process, so read it
// through globalThis rather than assume it exists.
const env = (import.meta as unknown as { env?: Record<string, string> }).env;
const nodeEnv = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env;
export const projectId =
  env?.VITE_SANITY_PROJECT_ID ?? nodeEnv?.VITE_SANITY_PROJECT_ID ?? '';
export const dataset =
  env?.VITE_SANITY_DATASET ?? nodeEnv?.VITE_SANITY_DATASET ?? 'production';

// A read token lets the build read a private dataset. Without one the client
// reads the dataset as a public visitor would. The token comes from
// process.env only, which exists at build time in Node and not in the
// browser, so it never reaches the bundle. Never give it a VITE_ prefix:
// Vite would ship it to the browser.
const token = nodeEnv?.SANITY_READ_TOKEN || undefined;

export const sanity = createClient({
  projectId,
  dataset,
  apiVersion: '2024-01-01',
  // Content is fetched at build time, so read from the API rather than the
  // CDN — a stale edit would be baked into the deploy.
  useCdn: false,
  token,
  // Published documents only. With a token, the API would otherwise return
  // drafts as well, and a draft must never reach the site.
  perspective: 'published',
});

/**
 * An event is upcoming until its last day is over. `endDate` is set only on
 * events that run more than one day, so every other event ends on `date`.
 * Every query that splits upcoming from past uses these two.
 */
const NOT_ENDED = `coalesce(endDate, date) >= $today`;
const ENDED = `coalesce(endDate, date) < $today`;

export type ProgramEvent = {
  _id: string;
  date: string;
  /** The last day of an event that runs more than one day. */
  endDate?: string;
  /** Set when this date has its own title. The program name is implied. */
  title?: string;
  startTime?: string;
  endTime?: string;
  slug: string;
  venueName?: string;
  venueAddress?: string;
};

export type Program = {
  _id: string;
  name: string;
  slug: string;
  kind: 'ongoing' | 'limited';
  /** Who leads it, shown as "with …". Empty means no line. */
  ledBy?: string;
  shortDescription: string;
  description?: unknown[];
  heroImage?: { url: string; hotspot?: { x: number; y: number } };
  registrationEnabled: boolean;
  /** Every date ahead. The page shows the first four, as Mini events. */
  upcoming: ListEvent[];
  past: ProgramEvent[];
};

const EVENT_FIELDS = `
  _id,
  date,
  endDate,
  "title": titleOverride,
  startTime,
  endTime,
  "slug": slug.current,
  "venueName": venue->name,
  "venueAddress": venue->address
`;

export type ProgramCard = {
  _id: string;
  name: string;
  slug: string;
  kind: 'ongoing' | 'limited';
  status: 'active' | 'paused' | 'retired';
  /** Who leads it, shown as "with …". Empty means no line. */
  ledBy?: string;
  shortDescription: string;
  heroImage?: { url: string; hotspot?: { x: number; y: number } };
  /** How many dates are still ahead, so the card can say so without a second query. */
  upcomingCount: number;
  /** When it meets, such as "Mondays, 7:30pm". Optional: older documents have none. */
  rhythm?: string;
  /** A short notice, such as a break. It takes the place of "Ask about the next one". */
  notice?: string;
  /** The next four dates, soonest first, for the date badges on /programs. */
  next: ListEvent[];
};

/**
 * The programs index. Retired programs keep their page — the archive is the
 * point — but they do not belong in a list of what the organization offers.
 */
export async function getPrograms(today: string): Promise<ProgramCard[]> {
  return sanity.fetch(
    `*[_type == "program" && defined(slug.current) && status != "retired"]
      | order(name asc) {
        _id, name, ledBy, kind, status, shortDescription, rhythm, notice,
        "slug": slug.current,
        "heroImage": heroImage{"url": asset->url, hotspot},
        "upcomingCount": count(*[_type == "event" && program._ref == ^._id && ${NOT_ENDED}]),
        "next": *[_type == "event" && program._ref == ^._id && ${NOT_ENDED}]
          | order(date asc) [0...4] { ${LIST_FIELDS} }
      }`,
    { today }
  );
}

/** Slugs of every program that should have a page. */
export async function getProgramSlugs(): Promise<string[]> {
  return sanity.fetch<string[]>(
    `*[_type == "program" && defined(slug.current)].slug.current`
  );
}

export async function getProgram(slug: string, today: string): Promise<Program | null> {
  return sanity.fetch<Program | null>(
    `*[_type == "program" && slug.current == $slug][0]{
      _id,
      name,
      "slug": slug.current,
      kind,
      ledBy,
      shortDescription,
      description,
      "heroImage": heroImage{"url": asset->url, hotspot},
      "registrationEnabled": coalesce(registration.enabled, false),
      "upcoming": *[_type == "event" && program._ref == ^._id && ${NOT_ENDED}]
        | order(date asc) { ${LIST_FIELDS} },
      "past": *[_type == "event" && program._ref == ^._id && ${ENDED}]
        | order(date desc) [0...12] { ${EVENT_FIELDS} }
    }`,
    { slug, today }
  );
}

export type ListEvent = {
  _id: string;
  date: string;
  /** The last day of an event that runs more than one day. */
  endDate?: string;
  startTime?: string;
  endTime?: string;
  slug: string;
  title: string;
  programName?: string;
  programSlug?: string;
  venueName?: string;
  /** Absent for private homes on purpose: the card then says to contact us. */
  venueAddress?: string;
  /** For cards: the event's own description as plain text, else the program's one line. */
  description?: string;
};

// An event's own title wins over its program's name. programName and
// programSlug stay, so a titled date can still say what it is part of.
// An event's own description is rich text. A card shows it as plain text.
const LIST_FIELDS = `
  _id,
  date,
  endDate,
  startTime,
  endTime,
  "slug": slug.current,
  "title": coalesce(titleOverride, program->name),
  "programName": program->name,
  "programSlug": program->slug.current,
  "venueName": venue->name,
  "venueAddress": venue->address,
  "description": select(
    length(pt::text(description)) > 0 => pt::text(description),
    program->shortDescription
  )
`;

/**
 * One query for the whole events page: everything ahead, oldest first, then
 * the archive newest first. The archive is capped — five years of a weekly
 * program is a lot of rows to bake into one document.
 */
export async function getEventsList(today: string): Promise<{
  upcoming: ListEvent[];
  past: ListEvent[];
}> {
  return sanity.fetch(
    `{
      "upcoming": *[_type == "event" && ${NOT_ENDED}] | order(date asc) { ${LIST_FIELDS} },
      "past": *[_type == "event" && ${ENDED}] | order(date desc) [0...200] { ${LIST_FIELDS} }
    }`,
    { today }
  );
}

/** A program as the events filter shows it: a chip, and an intro on its own page. */
export type EventProgram = {
  name: string;
  slug: string;
  ledBy?: string;
  shortDescription?: string;
};

/**
 * Every program with at least one date, past or ahead, A to Z. These are the
 * events filter chips, and each one gets a page at /events/program/:slug.
 * A program with no dates gets no chip, so the filter never offers an empty
 * list.
 */
export async function getEventPrograms(): Promise<EventProgram[]> {
  return sanity.fetch(
    `*[_type == "program" && defined(slug.current)
        && count(*[_type == "event" && program._ref == ^._id]) > 0]
      | order(name asc) { name, "slug": slug.current, ledBy, shortDescription }`
  );
}

export type RegistrationField = {
  _key: string;
  label: string;
  name: string;
  type: 'text' | 'email' | 'phone' | 'textarea' | 'select' | 'checkbox';
  required?: boolean;
  options?: string[];
};

export type EventDetail = {
  _id: string;
  date: string;
  /** The last day of an event that runs more than one day. */
  endDate?: string;
  startTime?: string;
  endTime?: string;
  slug: string;
  /** The event's own title. On a program date it replaces the program name. */
  titleOverride?: string;
  /** Rich text. When set, the page shows it in place of the program's description. */
  description?: unknown[];
  /** The same description as plain text, for the meta description. */
  descriptionText?: string;
  noteOverride?: unknown[];
  capacity?: number;
  registrationCloses?: string;
  registrationEnabled?: 'inherit' | 'on' | 'off';
  signupUrl?: string;
  venue?: { name: string; address?: string; mapUrl?: string; accessNotes?: string };
  program?: {
    name: string;
    slug: string;
    shortDescription?: string;
    registration?: {
      enabled?: boolean;
      fields?: RegistrationField[];
    };
  };
  artists?: { _id: string; name: string; slug: string }[];
  /** Found by reverse lookup — an exhibition references its events, not the other way round. */
  exhibition?: { title: string; slug: string };
  /** The program's next dates after this one, for "More …" beside the event. */
  otherDates?: ListEvent[];
};

/**
 * Where an event lives on the site. An occurrence sits under its program so
 * the address says what it belongs to; a one-off has no program to sit under.
 * Every link to an event goes through here.
 */
export function eventHref(e: { slug: string; programSlug?: string }): string {
  return e.programSlug ? `/programs/${e.programSlug}/${e.slug}` : `/events/${e.slug}`;
}

/** Every event that should have a page, as a route path. */
export async function getEventPaths(): Promise<string[]> {
  return sanity.fetch<string[]>(
    `*[_type == "event" && defined(slug.current)]{
      "path": select(
        defined(program->slug.current) =>
          "/programs/" + program->slug.current + "/" + slug.current,
        "/events/" + slug.current
      )
    }.path`
  );
}

const DETAIL_FIELDS = `
  _id, date, endDate, startTime, endTime, titleOverride, description, noteOverride,
  "descriptionText": pt::text(description),
  capacity, registrationCloses, registrationEnabled, signupUrl,
  "slug": slug.current,
  "venue": venue->{name, address, mapUrl, accessNotes},
  "program": program->{
    name, "slug": slug.current, shortDescription,
    // Only what the signup form needs. The notification and leader
    // addresses are private, and anything fetched here is baked into the
    // page's HTML and data file.
    "registration": registration{enabled, fields}
  },
  "artists": artists[]->{_id, name, "slug": slug.current},
  "exhibition": *[_type == "exhibition" && references(^._id)][0]{
    title, "slug": slug.current
  },
  "otherDates": select(
    defined(program) => *[_type == "event" && program._ref == ^.program._ref
        && _id != ^._id && ${NOT_ENDED}] | order(date asc) [0...3] { ${LIST_FIELDS} },
    []
  )
`;

/** One occurrence of a program, addressed by program and date. */
export async function getEvent(
  programSlug: string,
  dateSlug: string,
  today: string
): Promise<EventDetail | null> {
  return sanity.fetch<EventDetail | null>(
    `*[_type == "event"
        && slug.current == $dateSlug
        && program->slug.current == $programSlug][0]{ ${DETAIL_FIELDS} }`,
    { programSlug, dateSlug, today }
  );
}

/** A one-off, which belongs to no program and so carries its own title. */
export async function getStandaloneEvent(slug: string, today: string): Promise<EventDetail | null> {
  return sanity.fetch<EventDetail | null>(
    `*[_type == "event"
        && slug.current == $slug
        && !defined(program)][0]{ ${DETAIL_FIELDS} }`,
    { slug, today }
  );
}

/**
 * Signups are defined once on the program. An individual date may force
 * them on or off, but "inherit" is the answer for almost every date.
 */
export function signupsOpen(e: EventDetail): boolean {
  if (e.registrationEnabled === 'off') return false;
  if (e.registrationEnabled === 'on') return true;
  return Boolean(e.program?.registration?.enabled);
}

/* ------------------------------------------------------------------ *
 * Artists
 * ------------------------------------------------------------------ */

export type ArtistLink = { _key: string; label: string; url: string };

export type ArtistWork = {
  kind?: import('./workRules').Kind;
  year?: number;
  url?: string;
  role?: string;
  publication?: string;
  excerpt?: string;
  _key: string;
  title?: string;
  medium?: string;
  credit?: string;
  /** Width and height are the original upload's, in pixels. */
  image?: { url: string; width: number; height: number };
};

export type Medium = { name: string; slug: string };

export type ArtistCard = {
  _id: string;
  name: string;
  slug: string;
  sortName: string;
  mediums: Medium[];
  /** hotspot is the focal point an editor set in the studio, as 0–1 fractions. */
  headshot?: { url: string; hotspot?: { x: number; y: number } };
};

export type ArtistDetail = ArtistCard & {
  bio?: unknown[];
  links?: ArtistLink[];
  works?: ArtistWork[];
};

// Mediums are moving from typed strings to references to medium documents.
// Until the migration runs, production holds strings, so this reads both:
// references resolve to {name, slug}, and strings pass through as they are.
// normalizeMediums turns the strings into the same shape.
const ARTIST_CARD = `
  _id,
  name,
  sortName,
  "mediums": select(
    defined(mediums[0]._ref) => mediums[]->{name, "slug": slug.current},
    mediums
  ),
  "slug": slug.current,
  "headshot": headshot{"url": asset->url, hotspot}
`;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

type RawMediums = (Medium | string | null)[] | null | undefined;

/** Strings from before the migration become {name, slug}. Dangling references drop out. */
function normalizeMediums(raw: RawMediums): Medium[] {
  return (raw ?? []).flatMap((m) => {
    if (!m) return [];
    if (typeof m === 'string') return [{ name: m.trim(), slug: slugify(m) }];
    return m.name && m.slug ? [m] : [];
  });
}

function normalizeArtist<T extends { mediums?: RawMediums }>(a: T): T & { mediums: Medium[] } {
  return { ...a, mediums: normalizeMediums(a.mediums) };
}

/** Everyone, filed the way a person reads a list — by sortName, not name. */
export async function getArtists(): Promise<ArtistCard[]> {
  const rows = await sanity.fetch(
    `*[_type == "artist" && defined(slug.current)] | order(sortName asc) { ${ARTIST_CARD} }`
  );
  return rows.map(normalizeArtist);
}

export async function getIntakeMediums(): Promise<{ _id: string; name: string }[]> {
  return sanity.fetch(`*[_type == "medium" && defined(name) && defined(slug.current)]
    | order(order asc, name asc){_id, name}`);
}

/**
 * Every medium, in the order set in the studio. Before the migration there
 * are no medium documents, so the list comes from the artists' strings, A to Z.
 */
export async function getMediums(): Promise<Medium[]> {
  const docs: Medium[] = await sanity.fetch(
    `*[_type == "medium" && defined(slug.current)] | order(order asc, name asc){name, "slug": slug.current}`
  );
  if (docs.length > 0) return docs;
  const artists = await getArtists();
  const bySlug = new Map(artists.flatMap((a) => a.mediums).map((m) => [m.slug, m]));
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getArtistSlugs(): Promise<string[]> {
  return sanity.fetch(`*[_type == "artist" && defined(slug.current)].slug.current`);
}

export async function getArtist(slug: string): Promise<ArtistDetail | null> {
  const row = await sanity.fetch(
    `*[_type == "artist" && slug.current == $slug][0]{
      ${ARTIST_CARD},
      bio,
      links,
      works[]{
        _key, kind, title, medium, credit, year, role, url, publication, excerpt,
        "image": image{
          "url": asset->url,
          "width": asset->metadata.dimensions.width,
          "height": asset->metadata.dimensions.height
        }
      }
    }`,
    { slug }
  );
  return row ? normalizeArtist(row) : null;
}

/* ------------------------------------------------------------------ *
 * Exhibitions
 * ------------------------------------------------------------------ */

export type ExhibitionCard = {
  _id: string;
  title: string;
  slug: string;
  series?: string;
  startDate: string;
  endDate?: string;
  venueName?: string;
  heroImage?: { url: string };
};

export type ExhibitionDetail = ExhibitionCard & {
  description?: unknown[];
  venue?: { name: string; address?: string; mapUrl?: string; accessNotes?: string };
  relatedEvents?: ListEvent[];
};

// series is a reference to a series document since 2026-11-20. coalesce keeps
// an unmigrated string working: on a string, series->name is null.
const EXHIBITION_CARD = `
  _id,
  title,
  "series": coalesce(series->name, series),
  startDate,
  endDate,
  "slug": slug.current,
  "venueName": venue->name,
  "heroImage": heroImage{"url": asset->url}
`;

/** Newest first — an exhibition archive reads backwards from now. */
export async function getExhibitions(): Promise<ExhibitionCard[]> {
  return sanity.fetch(
    `*[_type == "exhibition" && defined(slug.current)] | order(startDate desc) { ${EXHIBITION_CARD} }`
  );
}

export async function getExhibitionSlugs(): Promise<string[]> {
  return sanity.fetch(`*[_type == "exhibition" && defined(slug.current)].slug.current`);
}

export async function getExhibition(slug: string): Promise<ExhibitionDetail | null> {
  return sanity.fetch(
    `*[_type == "exhibition" && slug.current == $slug][0]{
      ${EXHIBITION_CARD},
      description,
      "venue": venue->{name, address, mapUrl, accessNotes},
      "relatedEvents": relatedEvents[]->{ ${LIST_FIELDS} }
    }`,
    { slug }
  );
}

/* ------------------------------------------------------------------ *
 * Home page
 * ------------------------------------------------------------------ */

/** A program as Home lists it: a photo row, or a name and a line of text. */
export type HomeProgram = {
  _id: string;
  name: string;
  slug: string;
  kind: 'ongoing' | 'limited';
  /** Who leads it, shown as "with …". Empty means no line. */
  ledBy?: string;
  shortDescription: string;
  heroImage?: { url: string; hotspot?: { x: number; y: number } };
  featureOnHome: boolean;
};

/** The event in the hero. Its image falls back to its program's photo. */
export type FeaturedEvent = ListEvent & {
  image?: { url: string; hotspot?: { x: number; y: number } };
};

export type HomeContent = {
  /** The soonest upcoming event with "Feature on the home page" set, or null. */
  featuredEvent: FeaturedEvent | null;
  upcoming: ListEvent[];
  /** Every program that is not retired, by name. */
  programs: HomeProgram[];
};

/**
 * Everything on the home page that comes from the studio. Every field it
 * reads is optional: before the event field ships there is simply no
 * featured event, and the hero shows the photo instead.
 */
export async function getHomeContent(today: string, limit = 6): Promise<HomeContent> {
  const content: HomeContent = await sanity.fetch(
    `{
      "featuredEvent": *[_type == "event" && featureOnHome == true && ${NOT_ENDED}]
        | order(date asc) [0] {
          ${LIST_FIELDS},
          "description": select(
            length(pt::text(description)) > 0 => pt::text(description),
            coalesce(program->shortDescription, pt::text(noteOverride))
          ),
          "image": coalesce(image, program->heroImage){"url": asset->url, hotspot}
        },
      "upcoming": *[_type == "event" && ${NOT_ENDED}]
        | order(date asc) [0...$fetch] { ${LIST_FIELDS} },
      "programs": *[_type == "program" && defined(slug.current) && status != "retired"]
        | order(name asc) {
          _id, name, ledBy, kind, shortDescription,
          "slug": slug.current,
          "featureOnHome": coalesce(featureOnHome, false),
          "heroImage": heroImage{"url": asset->url, hotspot}
        }
    }`,
    // One extra, so the list still has six when the featured event is among them.
    { today, fetch: limit + 1 }
  );
  const featuredId = content.featuredEvent?._id;
  return {
    ...content,
    upcoming: content.upcoming.filter((e) => e._id !== featuredId).slice(0, limit),
  };
}

/* ------------------------------------------------------------------ *
 * People (About page)
 * ------------------------------------------------------------------ */

export type BoardOffice = 'chair' | 'viceChair' | 'secretary' | 'treasurer' | 'director';

export type Person = {
  _id: string;
  name: string;
  staffTitle?: string;
  boardOffice?: BoardOffice;
  photo?: { url: string; hotspot?: { x: number; y: number } };
  bio?: unknown[];
};

/**
 * Staff and board, in the order set in the studio. An empty list fails the
 * build: the About page would otherwise ship with no people on it, which
 * happens if the site is built before the people are seeded.
 */
export async function getPeople(): Promise<Person[]> {
  const people: Person[] = await sanity.fetch(
    `*[_type == "person"] | order(order asc, name asc){
      _id, name, staffTitle, boardOffice, bio,
      "photo": photo{"url": asset->url, hotspot}
    }`
  );
  if (people.length === 0) {
    throw new Error('No person documents in Sanity. Run scripts/seed-people.ts in mockingbird-studio first.');
  }
  return people;
}
