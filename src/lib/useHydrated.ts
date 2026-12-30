import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False in the prerendered HTML and while React takes the page over, then
 * true. Use it for anything the build cannot know, such as a random pick or
 * the #hash, so the first render still matches the HTML.
 */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
