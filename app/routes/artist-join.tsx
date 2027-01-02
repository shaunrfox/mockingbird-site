import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button, Heading, Text } from '@okshaun/components';
import { SiteWrapper } from '../../src/components/SiteWrapper';
import { ArtistForm } from '../../src/components/forms/ArtistForm';
import { getIntakeMediums } from '../../src/lib/sanity';
import { turnstileKey } from '../../src/lib/turnstile';
import type { Route } from './+types/artist-join';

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

export default function Join({ loaderData: { mediums } }: Route.ComponentProps) {
  const [invite, setInvite] = useState<string>();
  useEffect(() => {
    const page = window as Window & { artistInvite?: string };
    const token = page.artistInvite ?? location.hash.slice(1);
    delete page.artistInvite;
    if (location.hash) history.replaceState(history.state, '', location.pathname);
    queueMicrotask(() => setInvite((previous) => previous ?? token));
  }, []);
  return (
    <SiteWrapper py="48" gap="24" alignItems="start" maxWidth="3xl">
      {invite === undefined ? (
        <Text>Checking your invitation…</Text>
      ) : !/^[a-zA-Z0-9_-]{32,128}$/.test(invite) ? (
        <>
          <Heading as="h1">Join the artist directory</Heading>
          <Text>
            You’ll need an invitation to create a profile. Use our contact form to request one.
            Include your name, email address and a few words about your work.
          </Text>
          <Button
            as={Link}
            to="/contact?topic=artist-invitation"
            variant="primary"
            size="lg"
            iconAfter="arrow-right"
          >
            Request an invitation
          </Button>
          <Text color="text.subtlest">
            Already invited? Open the full link in your invitation email.
          </Text>
        </>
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
