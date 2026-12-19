import { Text, Tooltip } from '@okshaun/components';
import { text } from '@styled-system/recipes';
import { css, cx } from '@styled-system/css';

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

// A citation with a notice: the dashed underline says there is more, and a
// keyboard user gets the same focus ring as a link.
const noticeTrigger = cx(
  text({ dashedUnderline: true }),
  css({
    cursor: 'help',
    outlineWidth: '2',
    outlineStyle: 'solid',
    outlineColor: 'transparent',
    outlineOffset: '1',
    _focusVisible: {
      borderRadius: '4',
      outlineColor: 'border.focused',
    },
  })
);

type PullQuoteProps = {
  quote: string;
  /** Who said it, and where: "Austin Kleon, Steal Like an Artist". */
  cite: string;
  /**
   * A notice the source requires, such as a Bible translation's copyright
   * line. It shows in a tooltip on the citation, on hover and on focus.
   */
  notice?: string;
};

export function PullQuote({ quote, cite, notice }: PullQuoteProps) {
  return (
    <figure className={panel}>
      <blockquote>
        <Text as="p" textStyle="heading.xs" fontWeight="normal" color="text">
          {quote}
        </Text>
      </blockquote>
      <Text as="figcaption" textStyle="body.md" fontStyle="italic" color="text.accent.yellow" pt="12">
        –{' '}
        {notice ? (
          <Tooltip text={notice} size="lg" asChild>
            <span tabIndex={0} className={noticeTrigger}>
              {cite}
            </span>
          </Tooltip>
        ) : (
          cite
        )}
      </Text>
    </figure>
  );
}
