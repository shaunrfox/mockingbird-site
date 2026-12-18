import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button, Heading, Text } from '@okshaun/components';
import { Flex, VStack } from '@styled-system/jsx';
import { SiteWrapper } from '../components/SiteWrapper';
import { PageIntro } from '../components/PageIntro';
import { RuledColumns, RuledItem } from '../components/RuledColumns';
import { PullQuote } from '../components/PullQuote';
import type { OffsetPhotoProps } from '../components/OffsetPhoto';

type Way = { title: string; body: string };

type PartnerPageProps = {
  title: string;
  paragraphs: string[];
  waysHeading: string;
  ways: Way[];
  columns: 2 | 3;
  closing: string;
  contactLabel: string;
  quote?: ReactNode;
  photo: OffsetPhotoProps;
};

/**
 * The shared shape of the two partner pages. They stay separate pages
 * because their readers expect different levels of faith language.
 */
function PartnerPage({
  title,
  paragraphs,
  waysHeading,
  ways,
  columns,
  closing,
  contactLabel,
  quote,
  photo,
}: PartnerPageProps) {
  return (
    <>
      <SiteWrapper py={{ base: '48', lg: '80' }} alignItems="flex-start">
        <PageIntro title={title} paragraphs={paragraphs} photo={photo} />
      </SiteWrapper>

      <SiteWrapper pb={{ base: '64', lg: '96' }} alignItems="stretch">
        <VStack alignItems="flex-start" gap="32" width="full">
          <Heading as="h2" level="h3">
            {waysHeading}
          </Heading>
          <RuledColumns columns={columns}>
            {ways.map((w) => (
              <RuledItem key={w.title} title={w.title} body={w.body} />
            ))}
          </RuledColumns>
          <VStack alignItems="flex-start" gap="24" pt="24" maxWidth="[720px]">
            <Text as="p" textStyle="body.lg" color="text">
              {closing}
            </Text>
            <Flex gap="12" flexWrap="wrap">
              <Button as={Link} to="/contact" variant="primary">
                {contactLabel}
              </Button>
              <Button as={Link} to="/donate" variant="hollow">
                Give
              </Button>
            </Flex>
          </VStack>
          {quote ? (
            <VStack width="full" pt="24">
              {quote}
            </VStack>
          ) : null}
        </VStack>
      </SiteWrapper>
    </>
  );
}

export function Partner() {
  return (
    <PartnerPage
      title="Partner with Mockingbird Arts"
      paragraphs={[
        'Mockingbird Arts is a nonprofit community of artists in Austin. We help artists grow in character and craft, through gatherings, critique, workshops, and shows. We build on more than a decade of artist gatherings in Austin.',
        'We don’t have a building of our own yet. We meet in spaces all over the city, with partners who believe artists make Austin better.',
      ]}
      photo={{
        src: '/assets/partner-show.jpg',
        alt: 'Visitors look over framed gold and purple paintings, and a table of smaller prints, at a show.',
        width: 1200,
        height: 900,
      }}
      waysHeading="Ways to partner"
      columns={3}
      ways={[
        {
          title: 'Make something with us',
          body: 'Galleries and arts organizations can co-produce a show, a talk, or a workshop.',
        },
        { title: 'Share your space', body: 'Host a gathering, a critique night, or an exhibition.' },
        {
          title: 'Fund the work',
          body: 'Sponsor a program, a show, or a season. We’ll thank you by name at the event and on our website.',
        },
      ]}
      closing="Every gift helps keep our programs free and open to all. We’re artists in community, engaging the city, and enriching the culture."
      contactLabel="Talk to us"
    />
  );
}

export function ForChurches() {
  return (
    <PartnerPage
      title="A partner for your church’s artists"
      paragraphs={[
        'Artists in many churches feel alone in their calling. Their churches often aren’t sure how to care for them, and the artists aren’t sure where to take their work.',
        'Mockingbird Arts is an independent nonprofit in Austin. It builds on more than a decade of artist gatherings at Christ Church. Our work is shaped by a Christian understanding of human flourishing, and by the pursuit of truth, goodness, and beauty. We help artists grow in character and craft, in community.',
        'We don’t ask artists to leave their church. We want them to stay rooted where they worship, grow alongside artists from across the city, and bring what they learn back home.',
      ]}
      photo={{
        src: '/assets/for-churches-art.jpg',
        alt: 'Three large painted panels, one of them an angel, hang above a church altar, where a priest in white vestments holds a chalice.',
        width: 1200,
        height: 900,
      }}
      waysHeading="How we can work together"
      columns={2}
      ways={[
        {
          title: 'Send your artists',
          body: 'Our gatherings, critique groups, and workshops are open to everyone, and most are free.',
        },
        { title: 'Host us', body: 'Offer space for a gathering, a workshop, or a show.' },
        {
          title: 'Invite us in',
          body: 'We can lead a workshop for your artists, or talk with your staff about caring for the artists in your congregation.',
        },
        { title: 'Support the work', body: 'Gifts from churches help keep our programs low cost and/or free.' },
      ]}
      closing="We’d love to hear what your artists need."
      contactLabel="Get in touch"
      quote={
        <PullQuote
          quote="The heavens declare the glory of God; the skies proclaim the work of his hands."
          cite="Psalm 19:1 (NIV)"
          notice="Scripture quotation taken from The Holy Bible, New International Version® NIV®. Copyright © 1973, 1978, 1984, 2011 by Biblica, Inc.™ Used by permission. All rights reserved worldwide."
        />
      }
    />
  );
}
