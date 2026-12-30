import { Link } from 'react-router';
import { Button, Heading, Text } from '@okshaun/components';
import { css } from '@styled-system/css';
import { Flex, VStack } from '@styled-system/jsx';

// A contained card on the brand yellow, inside the page margins. Programs uses
// it for "First time here?", and Home uses it for giving.
const card = css({
  width: 'full',
  maxWidth: '[960px]',
  mx: 'auto',
  bg: 'brand.yellow',
  borderRadius: '16',
  px: { base: '24', md: '48' },
  py: { base: '32', md: '48' },
  // The yellow stays the same in dark mode, so the primary button keeps its
  // light-theme colors here: dark on yellow in both themes.
  '--oks-colors-bg-neutral-boldest': 'var(--oks-colors-neutral-100)',
  '--oks-colors-bg-neutral-bold-hovered': 'var(--oks-colors-neutral-90)',
  '--oks-colors-bg-neutral-bold-pressed': 'var(--oks-colors-neutral-100)',
  '--oks-colors-text-inverse': 'var(--oks-colors-neutral-0)',
  '--oks-colors-icon-decorative-inverse': 'var(--oks-colors-neutral-30)',
});

type YellowCardProps = {
  heading: string;
  body: string;
  action: { label: string; to: string };
};

/**
 * The text is neutral.100 (#292a2e) in both themes, as on the date badge: the
 * yellow does not change in dark mode, so `text` would turn light on it.
 */
export function YellowCard({ heading, body, action }: YellowCardProps) {
  return (
    <section className={card}>
      <Flex
        direction={{ base: 'column', md: 'row' }}
        gap={{ base: '24', md: '32' }}
        alignItems={{ base: 'flex-start', md: 'center' }}
        justifyContent="space-between"
      >
        <VStack alignItems="flex-start" gap="12">
          <Heading as="h2" color="neutral.100">
            {heading}
          </Heading>
          <Text as="p" textStyle="body.lg" color="neutral.100">
            {body}
          </Text>
        </VStack>
        <Button as={Link} to={action.to} variant="primary" iconAfter="arrow-right" flexShrink="0" size="lg">
          {action.label}
        </Button>
      </Flex>
    </section>
  );
}
