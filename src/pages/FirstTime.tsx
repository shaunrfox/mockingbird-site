import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button, Heading, Text } from '@okshaun/components';
import { link } from '@styled-system/recipes';
import { css, cx } from '@styled-system/css';
import { Grid, VStack } from '@styled-system/jsx';
import { SiteWrapper } from '../components/SiteWrapper';
import { PageIntro } from '../components/PageIntro';
import { RuledColumns, RuledItem } from '../components/RuledColumns';
import { PullQuote } from '../components/PullQuote';
import { Event } from '../components/Event/Event';
import type { ProgramCard } from '../lib/sanity';

const arrowLink = cx(link({ underline: false }), css({ color: 'text' }));
const nameLink = cx(link({ underline: false, bold: true }), css({ color: 'text' }));
// A link inside a sentence takes the sentence's color, as on the board.
const inlineLink = cx(link(), css({ color: 'inherit' }));

// The three ways in. The text is the page's own copy, not the programs'
// Sanity blurbs: it is written for someone who has never come before.
const START = [
  {
    eyebrow: 'To make',
    slug: 'maker-mondays',
    name: 'Maker Mondays',
    body: 'Bring whatever you’re working on and make it alongside other artists. Twice a month. Free, and open to every discipline and experience level.',
  },
  {
    eyebrow: 'To share',
    slug: 'artist-mornings',
    name: 'Artist Mornings',
    body: 'Share a work in progress, or come see what others are making. Once a month. Free and encouraging.',
  },
  {
    eyebrow: 'To get feedback',
    slug: 'visual-art-critique-group',
    name: 'Visual Art Critique Group',
    body: 'Bring a piece and get thoughtful, structured feedback from fellow artists. Twice a month. Free and open to all.',
  },
];

const QUESTIONS: { q: string; a: ReactNode }[] = [
  { q: 'Who is it for?', a: 'Artists of every discipline and experience level.' },
  {
    q: 'What does it cost?',
    a: 'Maker Mondays, Artist Mornings and the Visual Art Critique Group are free. Scholarships are available for The Intensive.',
  },
  {
    q: 'What should I bring?',
    a: 'Whatever you’re working on. At Artist Mornings, you can also just come see what others are making.',
  },
  { q: 'Do I need to sign up?', a: 'No signup needed for most gatherings — just come along.' },
  {
    q: 'Where do you meet?',
    a: (
      <>
        In spaces all over Austin. Some gatherings are in homes, so{' '}
        <Link to="/contact" className={inlineLink}>
          contact us for the address
        </Link>
        .
      </>
    ),
  },
  {
    q: 'Do I need to share your faith?',
    a: 'No. We have Christian roots, but you don’t need to share our faith to belong here. Artists of every background have a seat at our table.',
  },
];

type Props = {
  /** The active programs, with their next dates. */
  programs: ProgramCard[];
};

export function FirstTime({ programs }: Props) {
  return (
    <>
      <SiteWrapper py={{ base: '48', lg: '80' }} alignItems="flex-start">
        <PageIntro
          title="First time here?"
          paragraphs={[
            'Welcome. Mockingbird Arts is a community in Austin for artists who want to grow. Come as you are, at any stage, with whatever you make.',
          ]}
          photo={{
            src: '/assets/first-time-welcome.jpg',
            alt: 'About a dozen people sit on sofas and chairs in a sunny living room, listening to someone speak.',
            width: 1200,
            height: 900,
          }}
          photoWide
          actions={
            <>
              <Button as={Link} to="/events" variant="primary">
                See what’s coming up
              </Button>
              <Button as={Link} to="/contact" variant="hollow">
                Ask us a question
              </Button>
            </>
          }
        />
      </SiteWrapper>

      <SiteWrapper pb={{ base: '56', lg: '80' }} alignItems="stretch">
        <VStack alignItems="flex-start" gap="32" width="full">
          <Heading as="h2" level="h3">
            Three good places to start
          </Heading>
          <RuledColumns columns={3}>
            {START.map((s) => {
              const program = programs.find((p) => p.slug === s.slug);
              const next = program?.next[0];
              return (
                <RuledItem
                  key={s.slug}
                  eyebrow={s.eyebrow}
                  title={
                    program ? (
                      <Link to={`/programs/${s.slug}`} className={nameLink}>
                        {s.name}
                      </Link>
                    ) : (
                      s.name
                    )
                  }
                  body={s.body}
                >
                  {next ? (
                    <Event event={next} layout="mini" />
                  ) : (
                    <Text as="p" textStyle="body.sm" color="text.subtlest">
                      No dates on the calendar right now.{' '}
                      <Link to="/contact" className={inlineLink}>
                        Ask us about the next one
                      </Link>
                      .
                    </Text>
                  )}
                </RuledItem>
              );
            })}
          </RuledColumns>
          <Text as="p" textStyle="mono.md">
            <Link to="/programs" className={arrowLink}>
              All our programs →
            </Link>
          </Text>
        </VStack>
      </SiteWrapper>

      <SiteWrapper pb={{ base: '64', lg: '96' }}>
        <VStack alignItems="stretch" gap="40" width="full" maxWidth="4xl">
          <VStack alignItems="stretch" gap="24">
            <Heading as="h2" level="h3">
              Good to know
            </Heading>
            <dl>
              {QUESTIONS.map(({ q, a }) => (
                <Grid
                  key={q}
                  gridTemplateColumns={{ base: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1.7fr)' }}
                  columnGap="32"
                  rowGap="8"
                  py="20"
                  borderWidth="0"
                  borderTopWidth="1"
                  borderStyle="solid"
                  borderColor="border"
                >
                  <Text as="dt" textStyle="body.lg" fontFamily="sans" fontWeight="bold" color="text">
                    {q}
                  </Text>
                  <Text as="dd" textStyle="body.lg" color="text.subtlest" m="0">
                    {a}
                  </Text>
                </Grid>
              ))}
            </dl>
          </VStack>
          <PullQuote quote="Attention is the rarest and purest form of generosity." cite="Simone Weil" />
        </VStack>
      </SiteWrapper>
    </>
  );
}
