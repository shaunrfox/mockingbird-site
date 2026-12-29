import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Box, Button, Divider, Heading, Text } from '@okshaun/components';
import { link } from '@styled-system/recipes';
import { css, cx } from '@styled-system/css';
import { VStack } from '@styled-system/jsx';
import { SiteWrapper } from '../../src/components/SiteWrapper';
import { RichText } from '../../src/components/RichText';
import { Event } from '../../src/components/Event/Event';
import { RandomQuote } from '../../src/components/RandomQuote';
import { InterestForm } from '../../src/components/forms';
import { eventHref, getProgram, type ProgramEvent } from '../../src/lib/sanity';
import { QUOTE_BUCKETS } from '../../src/lib/quotes';
import { useHydrated } from '../../src/lib/useHydrated';
import { todayInAustin } from '../../src/lib/today';
import { eventDates, eventTimes } from '../../src/lib/event-format';
import type { Route } from './+types/program';

/**
 * Runs at BUILD time — ssr is false, so this never executes on a request.
 * The result is baked into the prerendered HTML.
 */
export async function loader({ params }: Route.LoaderArgs) {
  const today = todayInAustin();
  const program = await getProgram(params.slug, today);
  if (!program) throw new Response('Not found', { status: 404 });
  return { program };
}

export function meta({ data }: Route.MetaArgs) {
  if (!data?.program) return [{ title: 'Mockingbird Arts' }];
  return [
    { title: `${data.program.name} · Mockingbird Arts` },
    { name: 'description', content: data.program.shortDescription },
    { property: 'og:title', content: `${data.program.name} · Mockingbird Arts` },
    { property: 'og:description', content: data.program.shortDescription },
  ];
}

/** How many upcoming dates sit beside the description. The rest are on the events page. */
const UPCOMING_SHOWN = 4;

/** "Friday, December 11, 7pm–9pm", or a range for an event over several days. */
function when(e: ProgramEvent) {
  const dates = eventDates(e, {
    single: (d) =>
      new Date(`${d}T12:00:00`).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    year: false,
  });
  const time = eventTimes(e);
  return time ? `${dates}, ${time}` : dates;
}

// From lg up: the description and the past dates on the left, the photo and
// the upcoming dates on the right. On a phone the two columns dissolve
// (display: contents) and `order` sets one sequence: description, upcoming,
// photo, past.
const columns = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '48',
  lg: { flexDirection: 'row', gap: '64', alignItems: 'flex-start' },
});
// The columns split about 3 to 2, as on the board: 652 and 467px at 1280.
const column = css({
  display: 'contents',
  lg: { display: 'flex', flexDirection: 'column', gap: '48', flex: '[3]', minWidth: '0' },
});
const aside = cx(column, css({ lg: { flex: '[2]' } }));

// The photo is framed by CSS, never cropped at the source, with the
// "Yellow offset" shadow (yellow.60 at 20%, 12px down and right, no blur).
const photo = css({
  display: 'block',
  width: 'full',
  aspectRatio: '[616 / 470]',
  objectFit: 'cover',
  bg: 'bg.neutral',
  boxShadow: '[12px 12px 0 0 {colors.yellow.60/20}]',
});


const eyebrow = cx(
  link({ underline: false }),
  css({ textStyle: 'mono.md', textTransform: 'uppercase', letterSpacing: 'widest', color: 'text.subtlest' })
);
const arrowLink = cx(link({ underline: false }), css({ color: 'text' }));

export default function ProgramPage({ loaderData }: Route.ComponentProps) {
  const { program } = loaderData;
  const upcoming = program.upcoming.slice(0, UPCOMING_SHOWN);
  // "Join the waitlist" on /programs links to #ask-about, which opens the form
  // until someone presses the button. The prerendered page has it closed.
  const hydrated = useHydrated();
  const { hash } = useLocation();
  const [toggled, setToggled] = useState<boolean | null>(null);
  const asking = toggled ?? (hydrated && hash === '#ask-about');

  return (
    <SiteWrapper alignItems="stretch">
      <VStack alignItems="stretch" gap="40" pt="48" pb="64">
        <VStack alignItems="flex-start" gap="4">
          <Text textStyle="mono.md">
            <Link to="/programs" className={eyebrow}>
              Programs
            </Link>
          </Text>
          <Heading as="h1">{program.name}</Heading>
          {program.ledBy && (
            <Text textStyle="body.md" color="text.subtle">
              with {program.ledBy}
            </Text>
          )}
        </VStack>

        <Box className={columns}>
          <Box className={column}>
            <VStack alignItems="flex-start" gap="16" order={{ base: '1', lg: '0' }}>
              <Text as="p" textStyle="body.lg" color="text">
                {program.shortDescription}
              </Text>
              {/* The full description reads a step quieter than the lead above it. */}
              <RichText value={program.description} tone="quiet" />
              {/* The form opens in place, so asking keeps the program in view. */}
              <Button
                variant="hollow"
                size="sm"
                aria-expanded={asking}
                aria-controls="ask-about"
                onClick={() => setToggled(!asking)}
              >
                {`Ask about ${program.name}`}
              </Button>
              {asking && (
                <Box id="ask-about" alignSelf="stretch" maxWidth="[480px]">
                  <InterestForm programId={program._id} programName={program.name} />
                </Box>
              )}
            </VStack>

            {program.past.length > 0 && (
              <VStack alignItems="stretch" gap="24" order={{ base: '4', lg: '0' }}>
                <Divider direction="horizontal" />
                <Heading as="h2" level="h3" id="past">
                  Past
                </Heading>
                <VStack alignItems="flex-start" gap="8">
                  {program.past.map((e) => (
                    <Text key={e._id} color="text.subtlest">
                      <Link
                        to={eventHref({ slug: e.slug, programSlug: program.slug })}
                        className={arrowLink}
                      >
                        {/* A date with its own title names it: the program name is the page. */}
                        {e.title ? `${e.title}, ${when(e)}` : when(e)}
                      </Link>
                      {e.venueName ? ` · ${e.venueName}` : ''}
                    </Text>
                  ))}
                </VStack>
              </VStack>
            )}
          </Box>

          <Box className={aside}>
            {/* No gray box when there is no photo: the column just starts
                with the dates. */}
            {program.heroImage && (
              <Box order={{ base: '3', lg: '0' }} pe="12" pb="12">
                <img
                  src={`${program.heroImage.url}?w=1000&auto=format`}
                  alt=""
                  loading="lazy"
                  className={photo}
                  style={
                    program.heroImage.hotspot
                      ? {
                          objectPosition: `${program.heroImage.hotspot.x * 100}% ${program.heroImage.hotspot.y * 100}%`,
                        }
                      : undefined
                  }
                />
              </Box>
            )}

            <VStack alignItems="flex-start" gap="16" order={{ base: '2', lg: '0' }}>
              <Heading as="h2" level="h3">
                Upcoming
              </Heading>
              {upcoming.length === 0 ? (
                <Text as="p">No dates on the calendar right now.</Text>
              ) : (
                <VStack alignItems="flex-start" gap="16">
                  {upcoming.map((e) => (
                    <Event key={e._id} event={e} layout="mini" />
                  ))}
                </VStack>
              )}
              {/* The events filter page exists only for a program with dates. */}
              {(program.upcoming.length > 0 || program.past.length > 0) && (
                <Text textStyle="mono.md">
                  <Link to={`/events/program/${program.slug}`} className={arrowLink}>
                    All {program.name} →
                  </Link>
                </Text>
              )}
            </VStack>
          </Box>
        </Box>

        <Box pt="24">
          <RandomQuote from={QUOTE_BUCKETS.programs} />
        </Box>
      </VStack>
    </SiteWrapper>
  );
}
