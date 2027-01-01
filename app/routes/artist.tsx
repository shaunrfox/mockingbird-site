import { Link } from 'react-router';
import { Divider, Heading } from '@okshaun/components';
import { Flex, Grid, VStack } from '@styled-system/jsx';
import { link } from '@styled-system/recipes';
import { css } from '@styled-system/css';
import { SiteWrapper } from '../../src/components/SiteWrapper';
import { RichText } from '../../src/components/RichText';
import { TagList } from '../../src/components/Tag/Tag';
import { WorksGallery } from '../../src/components/WorksGallery/WorksGallery';
import { mediumHref, visibleWork } from '../../src/lib/artist';
import { getArtist } from '../../src/lib/sanity';
import type { Route } from './+types/artist';

export async function loader({ params }: Route.LoaderArgs) {
  const artist = await getArtist(params.slug);
  if (!artist) throw new Response('Not found', { status: 404 });
  return { artist };
}

export function meta({ data }: Route.MetaArgs) {
  const a = data?.artist;
  if (!a) return [{ title: 'Mockingbird Arts' }];
  return [
    { title: `${a.name} · Mockingbird Arts` },
    { name: 'description', content: a.mediums.map((m) => m.name).join(', ') },
    { property: 'og:title', content: a.name },
    ...(a.headshot ? [{ property: 'og:image', content: a.headshot.url }] : []),
  ];
}

const eyebrow = css({
  textStyle: 'mono.md',
  textTransform: 'uppercase',
  letterSpacing: 'widest',
});

// The photo is shown whole, at its own shape: resized by Sanity, never cropped.
const headshot = css({
  display: 'block',
  width: 'full',
  height: 'auto',
  borderRadius: '8',
});

export default function Artist({ loaderData }: Route.ComponentProps) {
  const { artist } = loaderData;
  const works = artist.works?.filter(visibleWork) ?? [];

  return (
    <SiteWrapper>
      <VStack
        className={css({ overflowWrap: 'anywhere' })}
        alignItems="flex-start"
        gap={{ base: '24', md: '32' }}
        py={{ base: '24', md: '40' }}
        width="full"
      >
        <Link to="/artists" className={`${eyebrow} ${link({ underline: false })}`}>
          <span aria-hidden>←</span>&nbsp;Artists
        </Link>
        <Grid
          width="full"
          maxWidth="6xl"
          gridTemplateColumns={{
            base: '1fr',
            md: artist.headshot ? '[minmax(0,2fr) minmax(0,3fr)]' : '1fr',
          }}
          alignItems="center"
          gap={{ base: '24', md: '40', lg: '56' }}
        >
          {artist.headshot && (
            <img
              src={`${artist.headshot.url}?w=1200&auto=format`}
              alt={artist.name}
              className={headshot}
            />
          )}
          <VStack alignItems="flex-start" gap="20" maxWidth="[65ch]">
            <VStack gap="12" alignItems="flex-start">
              <Heading as="h1">{artist.name}</Heading>
              {artist.mediums.length > 0 && (
                <TagList
                  items={artist.mediums.map((m) => ({ label: m.name, href: mediumHref(m) }))}
                  size="md"
                  aria-label="Mediums"
                />
              )}
            </VStack>
            <RichText value={artist.bio} />
            {artist.links?.length ? (
              <Flex flexWrap="wrap" columnGap="24" rowGap="12">
                {artist.links.map((l) => (
                  <a
                    key={l._key}
                    href={l.url}
                    className={link()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {l.label}&nbsp;<span aria-hidden>↗</span>
                  </a>
                ))}
              </Flex>
            ) : null}
          </VStack>
        </Grid>

        {works.length > 0 && (
          <VStack alignItems="flex-start" gap="24" width="full" pt="8">
            <Divider direction="horizontal" />
            <Heading as="h2">Work</Heading>
            <WorksGallery works={works} artistName={artist.name} />
          </VStack>
        )}
      </VStack>
    </SiteWrapper>
  );
}
