import type { ReactNode } from 'react';
import { Box, Heading, Text } from '@okshaun/components';
import { Flex, VStack } from '@styled-system/jsx';
import { OffsetPhoto, type OffsetPhotoProps } from './OffsetPhoto';

type PageIntroProps = {
  title: string;
  /** The opening paragraphs, one string each. */
  paragraphs: string[];
  /** Buttons under the text. */
  actions?: ReactNode;
  /** The photo beside the text from lg, and under it below lg. */
  photo?: OffsetPhotoProps;
  /**
   * The First time board gives the photo the larger share and centers the
   * text on it, as on Home. The partner boards give the text the larger
   * share and line both up at the top.
   */
  photoWide?: boolean;
};

/**
 * The top of First time here, Partner with us and For churches: the title,
 * the opening paragraphs, the buttons, and a photo beside them.
 */
export function PageIntro({ title, paragraphs, actions, photo, photoWide = false }: PageIntroProps) {
  const text = (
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

  if (!photo) return text;

  return (
    <Flex
      direction={{ base: 'column', lg: 'row' }}
      gap={{ base: '40', lg: '64' }}
      alignItems={{ base: 'stretch', lg: photoWide ? 'center' : 'flex-start' }}
      width="full"
    >
      <Box flex={photoWide ? '1' : '[1.2]'} minWidth="0">
        {text}
      </Box>
      {/* The 12px shadow hangs outside the box, so the column leaves room for it. */}
      <Box flex={photoWide ? '[1.15]' : '1'} minWidth="0" pe="12" pb="12">
        <OffsetPhoto {...photo} />
      </Box>
    </Flex>
  );
}
