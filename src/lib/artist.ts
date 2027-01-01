import type { ArtistWork, Medium } from './sanity';
import { platform } from './workRules';

export const mediumHref = (m: Medium) => `/artists/medium/${m.slug}`;

export function visibleWork(w: ArtistWork) {
  if (!w.kind || w.kind === 'image') return !!w.image?.url;
  if (!w.title?.trim()) return false;
  if (w.kind === 'writing') return !!w.excerpt?.trim();
  return (
    (w.kind === 'music' || (w.kind === 'video' && !!w.image?.url)) && !!platform(w.kind, w.url ?? '')
  );
}
