import { useState } from 'react';
import { PullQuote } from './PullQuote';
import type { Quote } from '../lib/quotes';
import { useHydrated } from '../lib/useHydrated';

/**
 * One quote from a group, picked again on each visit. Pages are prerendered,
 * so the pick has to happen in the browser: the HTML carries the first quote,
 * which is also what shows without JavaScript.
 */
export function RandomQuote({ from }: { from: Quote[] }) {
  const hydrated = useHydrated();
  const [roll] = useState(() => Math.random());
  const pick = from[hydrated ? Math.floor(roll * from.length) : 0];
  return pick ? <PullQuote {...pick} /> : null;
}
