import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

export default [
  // Newsletter confirmation states: standalone, no header/footer.
  route('newsletter/confirmed', 'routes/newsletter-confirmed.tsx'),
  route('newsletter/already-confirmed', 'routes/newsletter-already-confirmed.tsx'),
  route('newsletter/error', 'routes/newsletter-error.tsx'),

  layout('routes/main-layout.tsx', [
    index('routes/home.tsx'),
    route('about', 'routes/about.tsx'),
    route('programs/:slug', 'routes/program.tsx'),
    route('events', 'routes/events.tsx'),
    // Two segments after /events, so it never collides with a one-off at /events/:slug.
    route('events/program/:slug', 'routes/events-program.tsx'),
    route('programs/:programSlug/:dateSlug', 'routes/event.tsx'),
    // One-offs have no program to sit under.
    route('events/:slug', 'routes/standalone-event.tsx'),
    route('artists', 'routes/artists.tsx'),
    route('artists/submit', 'routes/artist-submit.tsx'),
    route('artists/join', 'routes/artist-join.tsx'),
    route('artists/medium/:slug', 'routes/artists-medium.tsx'),
    route('artists/:slug', 'routes/artist.tsx'),
    route('exhibitions', 'routes/exhibitions.tsx'),
    route('exhibitions/:slug', 'routes/exhibition.tsx'),
    route('programs', 'routes/programs.tsx'),
    route('donate', 'routes/donate.tsx'),
    route('contact', 'routes/contact.tsx'),
    route('first-time', 'routes/first-time.tsx'),
    route('partner', 'routes/partner.tsx'),
    route('for-churches', 'routes/for-churches.tsx'),
    // Any address no route above matches.
    route('*', 'routes/not-found.tsx'),
  ]),
] satisfies RouteConfig;
