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
// under it, and when it meets sit in three columns. A program with no dates has
// the "Ask about the next one" link in their place.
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
// Inside a sentence the underline is what marks the link.
const noticeLink = cx(link(), css({ color: 'text' }));

const WAITLIST = 'Join the waitlist';

/**
 * A program's notice, such as "On break for spring 2027. Join the waitlist if
 * you're interested in the next one." The words "Join the waitlist" link to
 * the form on the program's page, so an editor types a sentence, not a link.
 */
function Notice({ text, slug }: { text: string; slug: string }) {
  const at = text.indexOf(WAITLIST);
  return (
    <Text as="p" textStyle="body.md" color="text" maxWidth="2xl">
      {at < 0 ? (
        text
      ) : (
        <>
          {text.slice(0, at)}
          <Link to={`/programs/${slug}#ask-about`} className={noticeLink}>
            {WAITLIST}
          </Link>
          {text.slice(at + WAITLIST.length)}
        </>
      )}
    </Text>
  );
}

function ProgramRow({ program: p }: { program: ProgramCard }) {
  const next = p.next ?? [];
  return (
    <Box className={row}>
      <VStack gridArea="name" alignItems="flex-start" gap="4">
        <Heading as="h3" level="h3">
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

      <VStack gridArea="desc" alignItems="flex-start" gap="12">
        <Text
          as="p"
          textStyle={{ base: 'body.lg', lg: 'body.md' }}
          color="text.subtlest"
          maxWidth="2xl"
          textWrap="pretty"
        >
          {p.shortDescription}
        </Text>
        {p.notice && <Notice text={p.notice} slug={p.slug} />}
      </VStack>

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
      {/* With no dates, the link takes their place. A notice already says what's next. */}
      {next.length === 0 && !p.notice && (
        <Text gridArea="dates" textStyle="mono.sm" pt={{ lg: '4' }}>
          <Link to="/contact" className={arrowLink}>
            Ask about the next one →
          </Link>
        </Text>
      )}
    </Box>
  );
}

function ProgramGroup({ title, programs }: { title: string; programs: ProgramCard[] }) {
  if (programs.length === 0) return null;
  return (
    <Box as="section" width="full">
      {/* The same small label as "Coming up" on Home, so the program names lead. */}
      <Heading as="h2" textStyle="mono.lg" textTransform="uppercase" color="text.subtle" pb="20">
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
          <Heading as="h1">Our programs</Heading>
          <Text as="p" textStyle="body.lg" color="text.subtlest" maxWidth="3xl">
            Our programs are ways for artists to be together, to grow, and to be part of a guild.
            Artists of every discipline are welcome.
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
