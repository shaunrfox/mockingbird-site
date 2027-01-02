import type { ReactNode } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from 'react-router';
import { ThemeProvider, IconProvider } from '@okshaun/components';
import sprite from '../src/assets/logos-sprite.svg?raw';
import spriteUrl from '@okshaun/components/sprite.svg';
import '../src/index.css';
import '../src/App.css';

const DESCRIPTION =
  'Mockingbird Arts is a new nonprofit serving artists and the people of Austin, through hospitality, artist formation, and cultural engagement for the common good.';

/** Defaults. Any route exporting its own meta overrides these. */
export function meta() {
  return [
    { title: 'Mockingbird Arts' },
    { name: 'description', content: DESCRIPTION },
    { property: 'og:site_name', content: 'Mockingbird Arts' },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: 'Mockingbird Arts' },
    { property: 'og:description', content: DESCRIPTION },
    { property: 'og:image', content: 'https://mkbd.org/og-card.png' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ];
}

export function Layout({ children }: { children: ReactNode }) {
  const joining = /^\/artists\/(?:join|submit)\/?$/.test(useLocation().pathname);
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        {/* Remove the fragment before scripts or browser analytics can see the URL. */}
        {joining && <script dangerouslySetInnerHTML={{ __html:
          `if(location.hash){window.artistInvite=location.hash.slice(1);history.replaceState(history.state,"",location.pathname)}`
        }} />}
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="stylesheet" href="https://use.typekit.net/gsh7kwc.css" />
        {/* Defines <givebutter-widget>, used on /donate. */}
        {!joining && <script async src="https://widgets.givebutter.com/latest.umd.cjs?acct=PSYXuqtDp9LtxC5I&p=other" />}
        <Meta />
        <Links />
      </head>
      <body>
        {/* Sprite is inlined at build time instead of injected by script on
            mount, so it exists in the prerendered HTML. */}
        <div
          aria-hidden="true"
          style={{ display: 'none' }}
          dangerouslySetInnerHTML={{ __html: sprite }}
        />
        {children}
        <ScrollRestoration />
        <Scripts />
        {/* Cloudflare Web Analytics */}
        {!joining && <script
          type="module"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "5fcdb2a62e2f43fb966d37eef8876118"}'
        />}
      </body>
    </html>
  );
}

export default function Root() {
  return (
    <ThemeProvider>
      <IconProvider spritePath={spriteUrl}>
        <Outlet />
      </IconProvider>
    </ThemeProvider>
  );
}
