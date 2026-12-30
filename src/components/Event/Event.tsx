import { Link } from 'react-router';
import { Box, Text } from '@okshaun/components';
import { link } from '@styled-system/recipes';
import { css, cx } from '@styled-system/css';
import { Flex } from '@styled-system/jsx';
import { eventHref, type ListEvent } from '../../lib/sanity';
import { badgeDate, eventDates, eventTimes, eventWhen, longDate } from '../../lib/event-format';
import { DateBadge } from './DateBadge';

// Figma shows card links in the text color, not the blue link color.
// No hover rule here: the link recipe already draws its hover underline with a
// background line, and a text-decoration underline would make two.
const linkInText = css({ color: 'text' });
const cardLink = cx(link({ underline: false }), linkInText);
// The link sets its own weight, so the Mini title asks for bold back.
const titleLink = cx(link({ underline: false, bold: true }), linkInText);

// The date badge: month and day on one line, 64 by 30px. Its text stays
// neutral.100 (#292a2e) in both themes, because the yellow does not change.
const badge = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: '0',
  width: '64',
  height: '[30px]',
  bg: 'brand.yellow',
  color: 'neutral.100',
  textStyle: 'mono.sm',
  fontWeight: 'bold',
  lineHeight: 'tight',
  whiteSpace: 'nowrap',
  textDecoration: 'none',
  _hover: { textDecoration: 'underline' },
  _focusVisible: {
    outlineStyle: 'solid',
    outlineWidth: '2',
    outlineColor: 'border.focused',
    outlineOffset: '2',
  },
});

type EventProps = {
  event: ListEvent;
  /**
   * full: Figma "Layout=Desktop" at md and up, "Layout=Mobile" below.
   * mini: Figma "Layout=Mini", badge + title + time, for home-page strips.
   * badge: month and day only, as a link. For rows of dates on /programs.
   */
  layout?: 'full' | 'mini' | 'badge';
  /** Hide the description, e.g. in a long archive. Figma "Show description". */
  showDescription?: boolean;
};

/**
 * Event listing. Figma: "Event" component set (2160:135), Mockingbird file.
 * Shared by /events and the home page.
 */
export function Event({ event: e, layout = 'full', showDescription = true }: EventProps) {
  // The badge shows the first day. The line beside it shows every day.
  const when = eventWhen(e);
  const href = eventHref(e);

  // A badge shows "JAN 11", and a run of minis repeats the same title. The
  // spoken name carries what the eye gets from the layout around the link:
  // the title, the full date, and the time.
  const label = [e.title, eventDates(e, { single: longDate }), eventTimes(e)]
    .filter(Boolean)
    .join(', ');

  if (layout === 'badge') {
    const { month, day } = badgeDate(e.date);
    return (
      <Link to={href} className={badge} aria-label={label}>
        {month} {day}
      </Link>
    );
  }

  if (layout === 'mini') {
    return (
      <Flex gap="16" alignItems="center">
        <DateBadge date={e.date} />
        <Flex direction="column" gap="4" minWidth="0">
          <Text textStyle="heading.xs" color="text" lineHeight="tight">
            <Link to={href} className={titleLink} aria-label={label}>
              {e.title}
            </Link>
          </Text>
          <Text textStyle="mono.sm" color="text" lineHeight="tight">
            {when}
          </Text>
        </Flex>
      </Flex>
    );
  }

  // A venue with no published address is a private home: say so instead of
  // leaving the reader to guess.
  const venueLines = e.venueName
    ? [e.venueName, e.venueAddress?.trim() || 'Contact us for the location']
    : [];

  return (
    <Flex direction={{ base: 'column', md: 'row' }} gap="16" alignItems="flex-start">
      <DateBadge date={e.date} />
      <Flex direction="column" gap="4" flex="1" minWidth="0" width="full">
        <Text textStyle="heading.xs" color="text" lineHeight="tight">
          {e.title}
        </Text>
        <Flex direction={{ base: 'column', md: 'row' }} gap={{ base: '8', md: '16' }}>
          <Flex direction="column" gap="8" flex="1" minWidth="0">
            <Text textStyle="mono.sm" color="text" lineHeight="tight">
              {when}
            </Text>
            {venueLines.length > 0 && (
              <Text textStyle="mono.sm" color="text" lineHeight="tight" whiteSpace="pre-line">
                {venueLines.join('\n')}
              </Text>
            )}
          </Flex>
          {showDescription && e.description && (
            <Text textStyle="body.sm" color="text.subtlest" lineHeight="tight" flex="1" minWidth="0">
              {e.description}
            </Text>
          )}
        </Flex>
        {/* brand.yellow is a site token (panda.config.ts). okshaun's Box types ship a
            fixed color list that does not include site tokens, so it is passed by its
            CSS variable. Switch to bg="brand.yellow" once okshaun types read the
            consumer's tokens. */}
        <Box height="2" bg="var(--oks-colors-brand-yellow)" width="full" aria-hidden="true" />
        <Text textStyle="mono.sm" color="text" lineHeight="tight">
          <Link to={href} className={cardLink}>
            View event details →
          </Link>
        </Text>
      </Flex>
    </Flex>
  );
}
