import { useState } from 'react';
import { Link } from 'react-router';
import { Box, Button, Divider, Heading, Text } from '@okshaun/components';
import { link } from '@styled-system/recipes';
import { css, cx } from '@styled-system/css';
import { VStack } from '@styled-system/jsx';
import { SiteWrapper } from '../components/SiteWrapper';
import { TagList } from '../components/Tag/Tag';
import { Event } from '../components/Event/Event';
import type { EventProgram, ListEvent } from '../lib/sanity';

const eventProgramHref = (p: { slug: string }) => `/events/program/${p.slug}`;

/** How many dates each list shows before "Show more", and how many each click adds. */
const PAGE = 12;

// The intro sits in a 280px column beside the list from lg up. Below that it
// sits above the list.
const layout = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  rowGap: '40',
  columnGap: '56',
  alignItems: 'start',
  lg: { gridTemplateColumns: '280px minmax(0, 1fr)' },
});

// Arrow links in the mono face and the text color, as on the event cards.
const arrowLink = cx(link({ underline: false }), css({ color: 'text' }));

type Props = {
  upcoming: ListEvent[];
  past: ListEvent[];
  programs: EventProgram[];
  /** The program this page filters by. Absent on /events, where "All" is selected. */
  current?: EventProgram;
};

/**
 * The events list, shared by /events and /events/program/:slug. Each program
 * page is prerendered, so the filter works without JavaScript and every
 * program has an address people can share. Same pattern as ArtistsIndex.
 */
export function EventsIndex({ upcoming, past, programs, current }: Props) {
  const [upShown, setUpShown] = useState(PAGE);
  const [pastShown, setPastShown] = useState(PAGE);

  const filters = [
    { label: 'All', href: '/events', selected: !current },
    ...programs.map((p) => ({
      label: p.name,
      href: eventProgramHref(p),
      selected: p.slug === current?.slug,
    })),
  ];

  const upVisible = upcoming.slice(0, upShown);
  const pastVisible = past.slice(0, pastShown);
  const pastMore = Math.min(PAGE, past.length - pastShown);

  // Upcoming dates grouped by month: "January 2027", then its dates.
  const months: Array<{ label: string; events: ListEvent[] }> = [];
  for (const e of upVisible) {
    const label = new Date(`${e.date}T12:00:00`).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
    const last = months[months.length - 1];
    if (last?.label === label) last.events.push(e);
    else months.push({ label, events: [e] });
  }

  // On a program's page its description is in the intro, so the cards leave
  // it out rather than repeat it on every date.
  const showDescription = !current;

  return (
    <SiteWrapper>
      <VStack alignItems="stretch" gap="40" py="48" width="full">
        <VStack alignItems="flex-start" gap="24">
          <Heading as="h1">{current ? `Events: ${current.name}` : 'Events'}</Heading>
          {programs.length > 0 ? (
            <nav aria-label="Filter events by program">
              <TagList items={filters} size="md" />
            </nav>
          ) : null}
        </VStack>

        <Box className={layout}>
          {current ? (
            <VStack alignItems="flex-start" gap="12">
              {current.shortDescription ? (
                <Text as="p" textStyle="body.lg" color="text.subtlest">
                  {current.shortDescription}
                </Text>
              ) : null}
              {current.ledBy ? (
                <Text as="p" textStyle="body.md" color="text.subtlest">
                  with {current.ledBy}
                </Text>
              ) : null}
              <Text as="p" textStyle="mono.md">
                <Link to={`/programs/${current.slug}`} className={arrowLink}>
                  About {current.name} →
                </Link>
              </Text>
            </VStack>
          ) : (
            <VStack alignItems="flex-start" gap="16">
              <Text as="p" textStyle="body.lg" color="text.subtlest">
                Make something. Share something. Come together. Most of our gatherings are
                small, and you&rsquo;re welcome at any of them.
              </Text>
              {/* A subscription beats checking back. Regenerated on every
                  deploy, same as every page here. */}
              <Button href="/events.ics" size="lg">
                Subscribe in your calendar
              </Button>
              <Text as="p" textStyle="mono.md">
                <Link to="/first-time" className={arrowLink}>
                  First time here? →
                </Link>
              </Text>
            </VStack>
          )}

          <VStack alignItems="stretch" gap="72" maxWidth="3xl" minWidth="0">
            <Box>
              <Heading as="h2" level="h3" pb="12">
                Upcoming
              </Heading>
              <Divider direction="horizontal" />
              {upcoming.length === 0 ? (
                <Text as="p" pt="24">
                  {current
                    ? `No ${current.name} dates on the calendar right now.`
                    : 'Nothing on the calendar right now.'}
                  {past.length > 0 ? ' The archive is below.' : null}
                </Text>
              ) : (
                <VStack alignItems="stretch" gap="0">
                  {months.map((m) => (
                    <Box as="section" key={m.label} aria-label={m.label}>
                      <Text
                        as="h3"
                        textStyle="mono.md"
                        textTransform="uppercase"
                        letterSpacing="widest"
                        color="text.subtlest"
                        pt="32"
                        pb="24"
                      >
                        {m.label}
                      </Text>
                      <VStack alignItems="stretch" gap="40">
                        {m.events.map((e) => (
                          <Event key={e._id} event={e} showDescription={showDescription} />
                        ))}
                      </VStack>
                    </Box>
                  ))}
                  {upShown < upcoming.length ? (
                    <Box pt="40" display="flex" justifyContent="center">
                      <Button size="sm" onClick={() => setUpShown(upShown + PAGE)}>
                        Show more
                      </Button>
                    </Box>
                  ) : null}
                </VStack>
              )}
            </Box>

            {past.length > 0 ? (
              <Box>
                {/* Anchor so the archive can be linked directly. */}
                <Heading as="h2" level="h3" id="past" pb="12">
                  Past
                </Heading>
                <Divider direction="horizontal" />
                {/* Descriptions repeat per program, so the archive leaves them out. */}
                <VStack alignItems="stretch" gap="40" pt="32">
                  {pastVisible.map((e) => (
                    <Event key={e._id} event={e} showDescription={false} />
                  ))}
                </VStack>
                {pastMore > 0 ? (
                  <Box pt="40" display="flex" justifyContent="center">
                    <Button onClick={() => setPastShown(pastShown + PAGE)}>
                      Show {pastMore} more
                    </Button>
                  </Box>
                ) : null}
                {/* Exhibitions are not in the main nav, so the archive is where
                    someone looking backwards will find them. */}
                <Box pt="40" display="flex" justifyContent="center">
                  <Text as="p" color="text.subtlest">
                    Looking for past shows? See{' '}
                    <Link to="/exhibitions" className={arrowLink}>
                      exhibitions →
                    </Link>
                  </Text>
                </Box>
              </Box>
            ) : null}
          </VStack>
        </Box>
      </VStack>
    </SiteWrapper>
  );
}
