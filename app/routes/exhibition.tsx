import { Link } from 'react-router';
import { Box, Divider, Heading, Text } from '@okshaun/components';
import { Flex, Grid, VStack } from '@styled-system/jsx';
import { css, cx } from '@styled-system/css';
import { link } from '@styled-system/recipes';
import { SiteWrapper } from '../../src/components/SiteWrapper';
import { RichText } from '../../src/components/RichText';
import { ContentImage } from '../../src/components/ContentImage';
import { ArtistCard } from '../../src/components/ArtistCard/ArtistCard';
import { exhibitionDates } from '../../src/lib/exhibition-format';
import { eventHref, getExhibition } from '../../src/lib/sanity';
import { eventDates } from '../../src/lib/event-format';
import type { Route } from './+types/exhibition';

const arrowLink = cx(link({ underline: false }), css({ color: 'text' }));
const eyebrowLink = cx(link({ underline: false }), css({ color: 'text.subtle' }));

export async function loader({ params }: Route.LoaderArgs) {
  const exhibition = await getExhibition(params.slug);
  if (!exhibition) throw new Response('Not found', { status: 404 });
  return { exhibition };
}

export function meta({ data }: Route.MetaArgs) {
  const e = data?.exhibition;
  if (!e) return [{ title: 'Mockingbird Arts' }];
  return [
    { title: `${e.title} · Mockingbird Arts` },
    { name: 'description', content: exhibitionDates(e) },
    { property: 'og:title', content: e.title },
    ...(e.heroImage ? [{ property: 'og:image', content: e.heroImage.url }] : []),
  ];
}

// The same columns as the Artists page (ArtistsIndex), so a card looks the
// same in both places.
const artistColumns = { base: 1, sm: 2, lg: 4 } as const;

export default function Exhibition({ loaderData }: Route.ComponentProps) {
  const { exhibition: e } = loaderData;

  return (
    <SiteWrapper>
      <VStack alignItems="stretch" gap="32" py="48" width="full">
        <VStack alignItems="flex-start" gap="8">
          <Text textStyle="mono.md" textTransform="uppercase" letterSpacing="wide">
            <Link to="/exhibitions" className={eyebrowLink}>
              Exhibitions
            </Link>
          </Text>
          <Heading as="h1">{e.title}</Heading>
          <Text textStyle="body.md" color="text.subtlest">
            {e.series ? `${e.series} · ` : ''}
            {exhibitionDates(e)}
          </Text>
        </VStack>

        {/* 7 of the 9 exhibitions on the old site have no image, so the page
            has to look finished without one. */}
        {e.heroImage ? (
          <ContentImage url={e.heroImage.url} alt={e.title} size="hero" />
        ) : null}

        {e.venue ? (
          <Box>
            <Text textStyle="heading.sm">{e.venue.name}</Text>
            {e.venue.address ? <Text>{e.venue.address}</Text> : null}
            {e.venue.accessNotes ? <Text>{e.venue.accessNotes}</Text> : null}
          </Box>
        ) : null}

        {e.description?.length ? (
          <Box maxWidth="[680px]">
            <RichText value={e.description} />
          </Box>
        ) : null}

        {e.artists?.length ? (
          <>
            <Divider direction="horizontal" />
            <VStack alignItems="stretch" gap="24">
              <Heading as="h2" level="h3">
                Artists
              </Heading>
              <Grid
                as="ul"
                columns={artistColumns}
                gap="24"
                width="full"
                listStyle="none"
                p="0"
                m="0"
              >
                {e.artists.map((a) => (
                  <li key={a._id}>
                    <ArtistCard artist={a} />
                  </li>
                ))}
              </Grid>
            </VStack>
          </>
        ) : null}

        {e.relatedEvents?.length ? (
          <>
            <Divider direction="horizontal" />
            <VStack alignItems="flex-start" gap="16">
              <Heading as="h2" level="h3">
                Events
              </Heading>
              <VStack alignItems="flex-start" gap="12">
                {e.relatedEvents.map((ev) => (
                  <Flex key={ev._id} flexDir="column">
                    <Text textStyle="heading.sm">
                      <Link to={eventHref(ev)} className={link({ underline: false })}>
                        {ev.title}
                      </Link>
                    </Text>
                    <Text>
                      {eventDates(ev, {
                        single: (d) =>
                          new Date(`${d}T12:00:00`).toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                          }),
                        year: false,
                      })}
                      {ev.venueName ? ` · ${ev.venueName}` : ''}
                    </Text>
                  </Flex>
                ))}
              </VStack>
            </VStack>
          </>
        ) : null}

        <Text as="p" textStyle="mono.md">
          <Link to="/exhibitions" className={arrowLink}>
            All exhibitions →
          </Link>
        </Text>
      </VStack>
    </SiteWrapper>
  );
}
