import { Link } from 'react-router';
import { Box, Divider, Heading, Text } from '@okshaun/components';
import { link } from '@styled-system/recipes';
import { css, cx } from '@styled-system/css';
import { Flex, VStack } from '@styled-system/jsx';
import { SiteWrapper } from '../../src/components/SiteWrapper';
import { Event } from '../../src/components/Event/Event';
import { YellowCard } from '../../src/components/YellowCard';
import { getPrograms, type ProgramCard } from '../../src/lib/sanity';
import { todayInAustin } from '../../src/lib/today';
import type { Route } from './+types/programs';

export async function loader() {
  const today = todayInAustin();
  return { programs: await getPrograms(today) };
}

export function meta() {
  return [
    { title: 'Programs · Mockingbird Arts' },
    {
      name: 'description',
      content:
        'Ongoing and limited-run programs for artists in Austin — writing, songwriting, making, and time together.',
    },
  ];
}

// One row per program. On a phone it stacks: name, description, when it
// meets, then the dates. From lg up the name, the description with its dates
// under it, and when it meets sit in three columns.
const row = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gridTemplateAreas: '"name" "desc" "meta" "dates"',
  rowGap: '16',
  columnGap: '40',
  py: { base: '32', lg: '28' },
  borderBottomWidth: '1',
  borderBottomStyle: 'solid',
  borderBottomColor: 'border',
  lg: {
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.15fr) 280px',
    gridTemplateAreas: '"name desc meta" "name dates meta"',
    gridTemplateRows: 'auto 1fr',
  },
});

// Program names and the arrow links read in the text color, as on event cards.
// The link sets its own weight, so the name asks for bold back.
const nameLink = cx(link({ underline: false, bold: true }), css({ color: 'text' }));
const arrowLink = cx(link({ underline: false }), css({ color: 'text' }));

function ProgramRow({ program: p }: { program: ProgramCard }) {
  const next = p.next ?? [];
  return (
    <Box className={row}>
      <VStack gridArea="name" alignItems="flex-start" gap="4">
        <Heading as="h3" level="h4">
          <Link to={`/programs/${p.slug}`} className={nameLink}>
            {p.name}
          </Link>
        </Heading>
        {p.ledBy && (
          <Text textStyle="body.md" color="text.subtle">
            with {p.ledBy}
          </Text>
        )}
      </VStack>

      <Text
        as="p"
        gridArea="desc"
        textStyle={{ base: 'body.lg', lg: 'body.md' }}
        color="text.subtlest"
        maxWidth="2xl"
      >
        {p.shortDescription}
      </Text>

      <VStack gridArea="meta" alignItems="flex-start" gap="4" pt={{ lg: '4' }}>
        {p.status === 'paused' && (
          <Text textStyle="mono.sm" color="text">
            On pause
          </Text>
        )}
        {p.rhythm && (
          <Text textStyle="mono.sm" color="text">
            {p.rhythm}
          </Text>
        )}
        {next.length === 0 && (
          <Text textStyle="mono.sm">
            <Link to="/contact" className={arrowLink}>
              Ask about the next one →
            </Link>
          </Text>
        )}
      </VStack>

      {next.length > 0 && (
        <Flex
          as="ul"
          gridArea="dates"
          flexWrap="wrap"
          gap="8"
          aria-label={`Next ${p.name} dates`}
          listStyle="none"
          pt={{ lg: '4' }}
        >
          {next.map((e) => (
            <li key={e._id}>
              <Event event={e} layout="badge" />
            </li>
          ))}
        </Flex>
      )}
    </Box>
  );
}

function ProgramGroup({ title, programs }: { title: string; programs: ProgramCard[] }) {
  if (programs.length === 0) return null;
  return (
    <Box as="section" width="full">
      <Heading as="h2" level="h3" pb="20">
        {title}
      </Heading>
      <Divider direction="horizontal" />
      {programs.map((p) => (
        <ProgramRow key={p._id} program={p} />
      ))}
    </Box>
  );
}

export default function Programs({ loaderData }: Route.ComponentProps) {
  const { programs } = loaderData;
  // Ongoing programs meet through the year. Limited runs happen once a year
  // or by cohort.
  const ongoing = programs.filter((p) => p.kind !== 'limited');
  const limited = programs.filter((p) => p.kind === 'limited');

  return (
    <VStack gap="80" pt="48" pb="64" width="full">
      <SiteWrapper gap="64" alignItems="flex-start">
        <VStack alignItems="flex-start" gap="8">
          <Heading as="h1">Good work. Better together.</Heading>
          <Text as="p" textStyle="body.lg" color="text.subtlest">
            Artists of every discipline are welcome. Find your practice. Find your people.
          </Text>
        </VStack>

        {programs.length === 0 ? (
          <Text>Nothing listed yet.</Text>
        ) : (
          <>
            <ProgramGroup title="Meets through the year" programs={ongoing} />
            <ProgramGroup title="Once a year, or by cohort" programs={limited} />
          </>
        )}
      </SiteWrapper>

      <SiteWrapper>
        <YellowCard
          heading="You don’t have to make it alone."
          body="Not sure where to start? We can help you find a gathering."
          action={{ label: 'First time here?', to: '/first-time' }}
        />
      </SiteWrapper>
    </VStack>
  );
}
