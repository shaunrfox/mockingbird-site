import type { Config } from '@react-router/dev/config';
import { loadEnv } from 'vite';

// The config runs in Node, outside Vite's env injection, so pull the same
// VITE_ vars in by hand before anything imports the Sanity client. The
// optional SANITY_READ_TOKEN comes in the same way. It only lands in
// process.env here, in Node: Vite ships VITE_ vars to the browser, never this.
Object.assign(process.env, loadEnv('production', process.cwd(), ['VITE_', 'SANITY_READ_TOKEN']));

export default {
  // Static site: no server at runtime. The paths below are rendered to real
  // HTML at build time; loaders run then, not on request.
  ssr: false,
  async prerender() {
    const {
      getProgramSlugs,
      getEventPaths,
      getEventPrograms,
      getArtistSlugs,
      getExhibitionSlugs,
      getMediums,
    } = await import('./src/lib/sanity');
    const [slugs, eventPaths, eventPrograms, artistSlugs, exhibitionSlugs, mediums] =
      await Promise.all([
        getProgramSlugs(),
        getEventPaths(),
        getEventPrograms(),
        getArtistSlugs(),
        getExhibitionSlugs(),
        getMediums(),
      ]);
    return [
      // Static pages. Every route in app/routes.ts belongs here — one that is
      // missing still resolves in the browser via the SPA fallback, but it
      // answers 404 and ships no content to a crawler.
      '/',
      '/about',
      '/programs',
      '/events',
      '/artists',
      '/artists/submit',
      '/artists/join',
      '/exhibitions',
      '/donate',
      '/contact',
      '/first-time',
      '/partner',
      '/for-churches',
      // The Worker redirects people to these after a newsletter confirmation,
      // so they are landing pages arrived at cold, not client-side routes.
      '/newsletter/confirmed',
      '/newsletter/already-confirmed',
      '/newsletter/error',
      // Everything below comes from Sanity — nobody maintains this list.
      ...slugs.map((s) => `/programs/${s}`),
      ...eventPaths,
      ...eventPrograms.map((p) => `/events/program/${p.slug}`),
      ...artistSlugs.map((s) => `/artists/${s}`),
      ...mediums.map((m) => `/artists/medium/${m.slug}`),
      ...exhibitionSlugs.map((s) => `/exhibitions/${s}`),
    ];
  },
} satisfies Config;
