import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { Button, Heading, Text } from '@okshaun/components';
import { SiteWrapper } from '../../src/components/SiteWrapper';
import { ArtistForm } from '../../src/components/forms/ArtistForm';
import { getIntakeMediums } from '../../src/lib/sanity';
import { turnstileKey } from '../../src/lib/turnstile';
import type { Route } from './+types/artist-submit';

export async function loader() {
  return { mediums: await getIntakeMediums() };
}

export function meta() {
  return [
    { title: 'Your artist profile · Mockingbird Arts' },
    { name: 'robots', content: 'noindex, nofollow' },
    { name: 'referrer', content: 'no-referrer' },
  ];
}

export default function Submit({ loaderData: { mediums } }: Route.ComponentProps) {
  const legacy = /^\/artists\/join\/?$/.test(useLocation().pathname);
  const [invite, setInvite] = useState<string>();
  useEffect(() => {
    const page = window as Window & { artistInvite?: string };
    const token = page.artistInvite ?? location.hash.slice(1);
    delete page.artistInvite;
    if (location.hash) history.replaceState(history.state, '', location.pathname);
    // Old invitations still work. Never treat a test link as a public submission.
    const credential = legacy || token.startsWith('test_') ? token : '';
    queueMicrotask(() => setInvite((previous) => previous ?? credential));
  }, [legacy]);
  return (
    <SiteWrapper py="48" gap="24" alignItems="start" maxWidth="3xl">
      {invite === undefined ? (
        <Text>Loading the artist form…</Text>
      ) : legacy && !invite ? (
        <Navigate to="/artists/submit" replace />
      ) : invite && !/^[a-zA-Z0-9_-]{32,128}$/.test(invite) ? (
        <Text>This invitation is incomplete. Reopen the full link or <Link to="/contact">contact us</Link>.</Text>
      ) : !mediums.length || !turnstileKey ? (
        <>
          <Heading as="h1">Your artist profile</Heading>
          <Text>We can’t accept profiles right now. Please try again later.</Text>
          <Button as={Link} to="/contact" size="lg">
            Contact us
          </Button>
        </>
      ) : (
        <ArtistForm invite={invite} mediums={mediums} />
      )}
    </SiteWrapper>
  );
}
