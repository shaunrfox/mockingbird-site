import type { ReactNode } from 'react';
import { Heading, Text } from '@okshaun/components';
import { Flex, VStack } from '@styled-system/jsx';

type PageIntroProps = {
  title: string;
  /** The opening paragraphs, one string each. */
  paragraphs: string[];
  /** Buttons under the text. */
  actions?: ReactNode;
};

/**
 * The top of First time here, Partner with us and For churches: the title,
 * the opening paragraphs, and the buttons. The boards put a photo beside it.
 * None of the three has a photo yet, so the text stands alone, at a readable
 * width, with no empty frame.
 */
export function PageIntro({ title, paragraphs, actions }: PageIntroProps) {
  return (
    <VStack alignItems="flex-start" gap="24" width="full" maxWidth="[640px]">
      <VStack alignItems="flex-start" gap="16">
        <Heading as="h1">{title}</Heading>
        {paragraphs.map((p) => (
          <Text key={p} as="p" textStyle="body.lg" color="text.subtlest">
            {p}
          </Text>
        ))}
      </VStack>
      {actions ? (
        <Flex gap="12" flexWrap="wrap">
          {actions}
        </Flex>
      ) : null}
    </VStack>
  );
}
