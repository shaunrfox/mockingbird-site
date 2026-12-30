import { Link } from 'react-router';
import { Box, Divider, Heading, Text } from '@okshaun/components';
import { VStack } from '@styled-system/jsx';
import { css } from '@styled-system/css';
import { GivebutterWidget } from '../../src/components/forms';
import { SiteWrapper } from '../../src/components/SiteWrapper';

export function meta() {
  return [
    { title: 'Donate · Mockingbird Arts' },
    {
      name: 'description',
      content:
        'Donate to Mockingbird Arts, a nonprofit that helps Austin artists of every discipline grow in character and craft through community, hospitality, and the arts.',
    },
    { property: 'og:title', content: 'Donate · Mockingbird Arts' },
  ];
}

// On a phone the form comes right after the first paragraph, so it is in view
// without scrolling. On wider screens the story sits beside the form.
const layout = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gridTemplateAreas: '"intro" "give" "rest"',
  rowGap: '20',
  columnGap: '48',
  alignItems: 'start',
  md: {
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
    gridTemplateRows: 'auto 1fr',
    gridTemplateAreas: '"intro give" "rest give"',
  },
});

const story = { textStyle: 'body.lg', color: 'text.subtlest' } as const;

const inlineLink = css({
  color: 'text',
  textDecoration: 'underline',
  textDecorationThickness: '1px',
  textUnderlineOffset: '3px',
});

export default function Donate() {
  return (
    <SiteWrapper py="48" gap="48" alignItems="stretch" maxWidth="5xl">
      <Box className={layout}>
        <VStack gridArea="intro" alignItems="start" gap="20">
          <Heading as="h1">Help us make room for artists</Heading>
          <Text {...story}>
            So much of making art happens alone. At Mockingbird Arts, we want to
            change that for the artists of Austin. We gather them around a table
            and give them a safe place to share their work. Then we cheer them on
            as they grow in character and craft, and become who they were meant
            to be.
          </Text>
        </VStack>

        <VStack gridArea="give" alignItems="stretch" gap="12">
          <GivebutterWidget />
          <Text fontSize="14" color="text.subtlest">
            Mockingbird Arts is applying for 501(c)(3) status with the IRS. We
            will send you a receipt for every gift.
          </Text>
        </VStack>

        <VStack gridArea="rest" alignItems="start" gap="20">
          <Text {...story}>
            Your gift helps pay for the simple things that make that possible: a
            room to meet in, a pot of coffee, materials for a workshop, and the
            people who keep it all running month after month. It also moves us
            toward a dream we hold close, a space of our own that can be a home
            for this community.
          </Text>
          <Text {...story}>
            If you&rsquo;re an artist, an art lover, or a lover of artists,
            we&rsquo;d love for you to be part of it. Thank you!
          </Text>
        </VStack>
      </Box>

      <Divider direction="horizontal" />

      <VStack alignItems="start" gap="8">
        <Heading as="h2">Other ways to help</Heading>
        <Text {...story} maxWidth="[40em]">
          Have a room we could borrow? Want to give time, or materials?{' '}
          <Link to="/contact" className={inlineLink}>
            Tell us about it
          </Link>
          . To send a check, mail it to Mockingbird Arts, 5900 Balcones Drive,
          Suite 14986, Austin, TX 78731.
        </Text>
      </VStack>

      <VStack
        as="figure"
        alignSelf="center"
        w="full"
        maxW="lg"
        m="0"
        gap="12"
        px="48"
        py="24"
        bg="bg.accent.orange.subtlest/40"
        textAlign="center"
      >
        <Text textStyle="body.lg" fontFamily="sans" color="text">
          Culture is a garden to be cultivated.
        </Text>
        <Text as="figcaption" color="text.accent.orange/70" italic>
          &ndash; Makoto Fujimura, Culture Care
        </Text>
      </VStack>
    </SiteWrapper>
  );
}
