import { Link } from 'react-router';
import { Box, Heading, Text } from '@okshaun/components';
import { Flex, VStack } from '@styled-system/jsx';
import { css, cx } from '@styled-system/css';
import { link } from '@styled-system/recipes';
import { SiteWrapper } from '../../src/components/SiteWrapper';
import { exhibitionShortDates, exhibitionYear } from '../../src/lib/exhibition-format';
import { getExhibitions, type ExhibitionCard } from '../../src/lib/sanity';
import type { Route } from './+types/exhibitions';

export async function loader() {
  return { exhibitions: await getExhibitions() };
}

export function meta() {
  return [
    { title: 'Exhibitions · Mockingbird Arts' },
    { name: 'description', content: 'Shows by artists in the Mockingbird Arts community.' },
    { property: 'og:title', content: 'Exhibitions · Mockingbird Arts' },
  ];
}

const arrowLink = cx(link({ underline: false }), css({ color: 'text' }));
const titleLink = cx(link({ underline: false, bold: true }), css({ color: 'text' }));

// The year sits in its own column beside its shows, on a phone too.
const yearGroup = css({
  display: 'grid',
  gridTemplateColumns: '[80px minmax(0, 1fr)]',
  columnGap: '0',
  borderWidth: '0',
  borderTopWidth: '2',
  borderStyle: 'solid',
  borderColor: 'yellow.60',
  py: '24',
  md: { gridTemplateColumns: '[152px minmax(0, 1fr)]' },
});

// A thin rule between shows in the same year.
const item = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8',
  py: '16',
  '&:first-child': { pt: '8' },
  '&:last-child': { pb: '0' },
  '&:not(:first-child)': { borderWidth: '0', borderTopWidth: '1', borderStyle: 'solid', borderColor: 'border' },
  md: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: '24' },
});

function Show({ e }: { e: ExhibitionCard }) {
  return (
    <li className={item}>
      <VStack alignItems="flex-start" gap="4" minWidth="0">
        <Heading as="h3" level="h4">
          <Link to={`/exhibitions/${e.slug}`} className={titleLink}>
            {e.title}
          </Link>
        </Heading>
        {e.series ? (
          <Text textStyle="body.md" color="text.subtlest">
            {e.series}
          </Text>
        ) : null}
      </VStack>
      <Text textStyle="mono.md" flexShrink="0" pt={{ md: '4' }}>
        {exhibitionShortDates(e)}
      </Text>
    </li>
  );
}

export default function Exhibitions({ loaderData }: Route.ComponentProps) {
  const { exhibitions } = loaderData;

  // Newest first, grouped by the year each show opened. The query already
  // sorts by start date, so the groups come out in order.
  const years: { year: string; shows: ExhibitionCard[] }[] = [];
  for (const e of exhibitions) {
    const year = exhibitionYear(e);
    const last = years[years.length - 1];
    if (last?.year === year) last.shows.push(e);
    else years.push({ year, shows: [e] });
  }

  return (
    <SiteWrapper>
      <VStack alignItems="stretch" gap="32" py="48" width="full">
        <VStack alignItems="flex-start" gap="12">
          <Box>
            <Heading as="h1">Exhibitions</Heading>
            <Text as="p" textStyle="body.md" color="text.subtlest">
              Shows by artists in our community.
            </Text>
          </Box>
          <Text as="p" textStyle="mono.md">
            <Link to="/artists" className={arrowLink}>
              Meet the artists behind the work →
            </Link>
          </Text>
        </VStack>

        {exhibitions.length === 0 ? (
          <Text>Nothing listed yet.</Text>
        ) : (
          <Box>
            {years.map(({ year, shows }) => (
              <section key={year} className={yearGroup} aria-labelledby={`year-${year}`}>
                <Heading as="h2" level="h4" id={`year-${year}`} pt="8">
                  {year}
                </Heading>
                <Flex as="ul" flexDir="column" listStyle="none" p="0" m="0" minWidth="0">
                  {shows.map((e) => (
                    <Show key={e._id} e={e} />
                  ))}
                </Flex>
              </section>
            ))}
          </Box>
        )}
      </VStack>
    </SiteWrapper>
  );
}
