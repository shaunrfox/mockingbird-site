import { Text } from '@okshaun/components';
import { Flex, VStack } from '@styled-system/jsx';

/**
 * Mary Oliver's three lines, on the pale orange panel. Home closes with them,
 * and About sets them after its story. `wide` fills the column, as About's
 * board shows. Without it the panel fits its text, as Home has always had it.
 */
export function MaryOliver({ wide = false }: { wide?: boolean }) {
  return (
    <VStack
      maxW="4xl"
      width={wide ? 'full' : 'fit'}
      mx="auto"
      gap="12"
      px={{ base: '32', md: '48' }}
      py={{ base: '16', md: '24' }}
      bg="bg.accent.orange.subtlest/40"
      alignItems={{ base: 'start', md: 'center' }}
    >
      <Text color="text.accent.orange/70" italic>
        Instructions for living a life:
      </Text>
      <Flex gap={{ base: '8', md: '20' }} direction={{ base: 'column', md: 'row' }}>
        <Text textStyle="body.lg" fontFamily="sans" color="text">
          Pay attention.
        </Text>
        <Text textStyle="body.lg" fontFamily="sans" color="text">
          Be astonished.
        </Text>
        <Text textStyle="body.lg" fontFamily="sans" color="text">
          Tell about it.
        </Text>
      </Flex>
      <Text color="text.accent.orange/70" italic>
        &ndash; Mary Oliver
      </Text>
    </VStack>
  );
}
