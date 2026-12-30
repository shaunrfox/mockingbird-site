/**
 * The site's quote bank. Copy each line exactly from the quote research note:
 * the wording there was checked against the source.
 *
 * Two ways to use it:
 * - The same quote every time: <PullQuote {...QUOTES.weilAttention} />
 * - A different quote on each visit: <RandomQuote from={QUOTE_BUCKETS.programs} />
 */
export type Quote = {
  quote: string;
  /** Who said it, and where: "Twyla Tharp, The Creative Habit". */
  cite: string;
  /** A notice the source requires, such as a Bible translation's copyright line. */
  notice?: string;
};

export const QUOTES = {
  fujimuraGarden: {
    quote:
      'Culture is not a territory to be won or lost but a resource we are called to steward with care. Culture is a garden to be cultivated.',
    cite: 'Makoto Fujimura, Culture Care',
  },
  lEngleListening: {
    quote:
      'We write, we make music, we draw pictures, because we are listening for meaning, feeling for healing.',
    cite: 'Madeleine L’Engle, Walking on Water',
  },
  tharpRoutine: {
    quote:
      'The routine is as much a part of the creative process as the lightning bolt of inspiration, maybe more. And this routine is available to everyone.',
    cite: 'Twyla Tharp, The Creative Habit',
  },
  oConnorStaring: {
    quote:
      'The writer should never be ashamed of staring. There is nothing that doesn’t require his attention.',
    cite: 'Flannery O’Connor, Mystery and Manners',
  },
  weilAttention: {
    quote: 'Attention is the rarest and purest form of generosity.',
    cite: 'Simone Weil',
  },
  kentExperiment: {
    quote: 'Consider everything an experiment.',
    cite: 'Corita Kent',
  },
} satisfies Record<string, Quote>;

/** Named groups for RandomQuote. The first quote in a group is the one in the prerendered page. */
export const QUOTE_BUCKETS = {
  programs: [
    QUOTES.lEngleListening,
    QUOTES.fujimuraGarden,
    QUOTES.tharpRoutine,
    QUOTES.oConnorStaring,
    QUOTES.weilAttention,
    QUOTES.kentExperiment,
  ],
} satisfies Record<string, Quote[]>;
