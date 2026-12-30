import type { ReactNode } from 'react';
import { Heading, Text } from '@okshaun/components';
import { Grid, VStack } from '@styled-system/jsx';

type RuledColumnsProps = {
  /** Columns from the breakpoint where they fit: 2 from md, 3 from lg. */
  columns: 2 | 3;
  children: ReactNode;
};

/**
 * A list of short items, each under a thick yellow rule. First time here,
 * Partner with us and For churches use it for their ways in.
 */
export function RuledColumns({ columns, children }: RuledColumnsProps) {
  return (
    <Grid
      as="ul"
      gridTemplateColumns={
        columns === 3
          ? { base: 'minmax(0, 1fr)', lg: 'repeat(3, minmax(0, 1fr))' }
          : { base: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }
      }
      columnGap="48"
      rowGap={{ base: '32', md: '40' }}
      width="full"
      listStyle="none"
      p="0"
      m="0"
    >
      {children}
    </Grid>
  );
}

type RuledItemProps = {
  /** A short label above the title, such as "To make". */
  eyebrow?: string;
  title: ReactNode;
  body: string;
  /** Anything under the text, such as the next date. */
  children?: ReactNode;
};

export function RuledItem({ eyebrow, title, body, children }: RuledItemProps) {
  return (
    <VStack
      as="li"
      alignItems="stretch"
      gap="16"
      borderWidth="0"
      borderTopWidth="2"
      borderStyle="solid"
      borderColor="yellow.60"
      pt="20"
    >
      <VStack alignItems="flex-start" gap="4">
        {eyebrow ? (
          <Text textStyle="mono.md" textTransform="uppercase" letterSpacing="wide" color="text.subtle">
            {eyebrow}
          </Text>
        ) : null}
        <Heading as="h3" level="h4">
          {title}
        </Heading>
        <Text as="p" textStyle="body.lg" color="text.subtlest">
          {body}
        </Text>
      </VStack>
      {children}
    </VStack>
  );
}
