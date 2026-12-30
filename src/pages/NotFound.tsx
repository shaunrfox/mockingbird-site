import { Link } from 'react-router';
import { Button, Heading, Text } from '@okshaun/components';
import { Flex, VStack } from '@styled-system/jsx';
import { SiteWrapper } from '../components/SiteWrapper';
import { PullQuote } from '../components/PullQuote';
import { QUOTES } from '../lib/quotes';
import { Logo } from '../components/Logo';

type Props = {
  /** Set for an error that is not a missing page, such as a failed load. */
  failed?: boolean;
};

/**
 * Shown for an address that matches no page, and for a page whose content
 * does not exist, such as an artist who was removed. It uses the newsletter
 * pages' card, inside the site header and footer. The footer carries the
 * full list of places to go instead.
 */
export function NotFound({ failed = false }: Props) {
  return (
    <SiteWrapper>
      <VStack alignItems="center" gap="40" py="64" width="full" maxWidth="lg" mx="auto">
        <Flex
          flexDir="column"
          gap="16"
          alignItems="center"
          px="32"
          pb="32"
          pt="24"
          width="full"
          bg="bg.neutral.subtle.hovered"
          rounded="16"
        >
          <Flex flexDir="column" alignItems="center">
            {/* Decorative: the heading beside it carries the meaning. */}
            <Logo variant='mkbd-sm-bird' width='40' color='bg.neutral.bold' altText='' />
            <Heading as="h1" textAlign="center">
              {failed ? 'Something went wrong' : 'Page not found'}
            </Heading>
          </Flex>
          <Text textStyle="body.lg" textAlign="center" color="text.subtlest">
            {failed
              ? 'This page did not load. Please try again in a moment.'
              : 'A mockingbird can sing up to about 200 different songs. This page isn’t one of them.'}
          </Text>
        </Flex>
        <Flex gap="8" flexWrap="wrap" justifyContent="center">
          <Button as={Link} to="/" variant="primary" size="lg" iconAfter="flag">
            Back to the site
          </Button>
          <Button as={Link} to="/events" variant="ghost" size="lg">
            See what’s coming up
          </Button>
        </Flex>
        <PullQuote {...QUOTES.kentExperiment} />
      </VStack>
    </SiteWrapper>
  );
}
