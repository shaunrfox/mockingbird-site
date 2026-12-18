import { Text } from '@okshaun/components';
import { css } from '@styled-system/css';

// A short quote on a pale yellow panel, centered. One per page at most, and
// only from the messaging document's quote bank.
const panel = css({
  width: 'full',
  maxWidth: 'lg',
  mx: 'auto',
  px: '32',
  py: '32',
  bg: 'yellow.60/10',
  textAlign: 'center',
});

type PullQuoteProps = {
  quote: string;
  /** Who said it, and where: "Austin Kleon, Steal Like an Artist". */
  cite: string;
};

export function PullQuote({ quote, cite }: PullQuoteProps) {
  return (
    <figure className={panel}>
      <blockquote>
        <Text as="p" textStyle="heading.xs" fontWeight="normal" color="text">
          {quote}
        </Text>
      </blockquote>
      <Text as="figcaption" textStyle="body.md" fontStyle="italic" color="text.accent.yellow" pt="12">
        – {cite}
      </Text>
    </figure>
  );
}
