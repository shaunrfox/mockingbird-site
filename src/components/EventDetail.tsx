import { useCallback, useSyncExternalStore } from 'react';
import { Link } from 'react-router';
import { Box, Divider, Heading, Text } from '@okshaun/components';
import { link } from '@styled-system/recipes';
import { css, cx } from '@styled-system/css';
import { Flex, VStack } from '@styled-system/jsx';
import { SiteWrapper } from './SiteWrapper';
import { RegistrationForm } from './forms';
import { Event } from './Event/Event';
import { RichText } from './RichText';
import { signupsOpen, type EventDetail } from '../lib/sanity';
import { eventTitle, eventWhen, lastDay, longDate } from '../lib/event-format';
import { todayInAustin } from '../lib/today';
import { msUntilClose, signupFields, signupsClosed } from '../lib/signups';

/**
 * The event page itself. Two routes render it — an occurrence at
 * /programs/:programSlug/:dateSlug and a one-off at /events/:slug — because
 * the address differs but nothing about the page does.
 */

// The event beside the program's other dates from lg up. On a phone the
// other dates follow the signup.
const layout = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  rowGap: '56',
  columnGap: '64',
  alignItems: 'start',
  lg: { gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr)' },
});

// Arrow links in the mono face and the text color, as on the event cards.
const arrowLink = cx(link({ underline: false }), css({ color: 'text' }));

/**
 * Whether "Signups close" has passed. The build writes the answer at build
 * time into the HTML, and the browser starts from that same answer so the
 * page hydrates cleanly. React then checks the browser's own clock, and
 * checks again when the close time comes while the page is open.
 */
function useSignupsClosed(closes: string | undefined, builtAt: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const ms = msUntilClose(closes);
      if (ms === null) return () => {};
      // A second late, so the check runs after the close, never on it.
      const id = setTimeout(onChange, ms + 1000);
      return () => clearTimeout(id);
    },
    [closes]
  );
  return useSyncExternalStore(
    subscribe,
    () => signupsClosed(closes),
    () => signupsClosed(closes, new Date(builtAt))
  );
}

export function EventDetailPage({ event, builtAt }: { event: EventDetail; builtAt: string }) {
  const title = eventTitle(event);
  // A multi-day event stays open for signups until its last day is over in Austin.
  const isPast = lastDay(event) < todayInAustin();
  const hasDescription = Array.isArray(event.description) && event.description.length > 0;
  const open = signupsOpen(event) && !isPast;
  // The signup Worker refuses a signup after this time, so hide the form too.
  const closed = useSignupsClosed(event.registrationCloses, builtAt);
  // A one-off has no program form, so it asks for a name and an email address.
  const fields = signupFields(event);
  const hasForm = open && fields.length > 0;
  const others = event.otherDates ?? [];

  return (
    <SiteWrapper>
      <Box className={layout} py="48" width="full">
        <VStack alignItems="stretch" gap="32">
          <Box>
            {event.program ? (
              <Text as="p" textStyle="body.md" color="text.subtlest">
                Part of{' '}
                <Link to={`/programs/${event.program.slug}`} className={link()}>
                  {event.program.name}
                </Link>
              </Text>
            ) : null}
            {/* Found by reverse lookup: the exhibition references its events,
                so an event can say what it belongs to without storing it. */}
            {event.exhibition ? (
              <Text as="p" textStyle="body.md" color="text.subtlest">
                Part of{' '}
                <Link to={`/exhibitions/${event.exhibition.slug}`} className={link()}>
                  {event.exhibition.title}
                </Link>
              </Text>
            ) : null}
            <Heading as="h1">{title}</Heading>
            <Text as="p" textStyle="body.lg" color="text">
              {eventWhen(event, { single: longDate })}
            </Text>
          </Box>

          {event.venue ? (
            <Box>
              <Heading as="h2" level="h3">
                {event.venue.name}
              </Heading>
              {/* The address is stored one line per line, so keep its breaks. */}
              {event.venue.address ? (
                <Text as="p" textStyle="body.lg" color="text.subtlest" whiteSpace="pre-line">
                  {event.venue.address}
                </Text>
              ) : null}
              {event.venue.accessNotes ? (
                <Text as="p" textStyle="body.md" color="text.subtlest" pt="8">
                  {event.venue.accessNotes}
                </Text>
              ) : !event.venue.address ? (
                <Text as="p" textStyle="body.lg" color="text.subtlest">
                  Address is sent to people who sign up.
                </Text>
              ) : null}
            </Box>
          ) : null}

          {/* The event's own description replaces the program's one line. */}
          {hasDescription ? (
            <RichText value={event.description} tone="quiet" />
          ) : event.program?.shortDescription ? (
            <Text as="p" textStyle="body.lg" color="text.subtlest">
              {event.program.shortDescription}
            </Text>
          ) : null}

          {event.artists?.length ? (
            <Box>
              <Heading as="h2" level="h3">
                Artists
              </Heading>
              {event.artists.map((a) => (
                <Text as="p" key={a._id} textStyle="body.lg">
                  <Link to={`/artists/${a.slug}`} className={link()}>
                    {a.name}
                  </Link>
                </Text>
              ))}
            </Box>
          ) : null}

          <Divider direction="horizontal" />

          {isPast ? (
            <Text as="p" textStyle="body.lg" color="text">
              This one has already happened.
            </Text>
          ) : hasForm && closed ? (
            <Text as="p" textStyle="body.lg" color="text">
              Signups for this date are closed.
            </Text>
          ) : hasForm ? (
            <Box>
              <Heading as="h2" level="h3">
                Sign up
              </Heading>
              {event.capacity ? <Text as="p">Space is limited to {event.capacity}.</Text> : null}
              <RegistrationForm eventId={event._id} fields={fields} />
            </Box>
          ) : event.signupUrl ? (
            <Flex>
              <a href={event.signupUrl} className={link()}>
                Sign up for this one
              </a>
            </Flex>
          ) : (
            <Text as="p" textStyle="body.lg" color="text">
              No signup needed — just come along.
            </Text>
          )}
        </VStack>

        {/* A one-off has no program, so no other dates to offer. */}
        {event.program ? (
          <VStack as="aside" alignItems="stretch" gap="16" aria-labelledby="more-dates">
            <Heading as="h2" level="h3" id="more-dates">
              More {event.program.name}
            </Heading>
            {others.length > 0 ? (
              others.map((e) => <Event key={e._id} event={e} layout="mini" />)
            ) : (
              <Text as="p" textStyle="body.md" color="text.subtlest">
                No other dates on the calendar yet.
              </Text>
            )}
            <Text as="p" textStyle="mono.md">
              <Link to={`/events/program/${event.program.slug}`} className={arrowLink}>
                All events →
              </Link>
            </Text>
          </VStack>
        ) : null}
      </Box>
    </SiteWrapper>
  );
}
