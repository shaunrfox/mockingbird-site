import { Partner } from '../../src/pages/Partner';

export function meta() {
  return [
    { title: 'Partner with us · Mockingbird Arts' },
    {
      name: 'description',
      content:
        'Galleries, venues, and sponsors: make something with Mockingbird Arts, share your space, or fund the work.',
    },
    { property: 'og:title', content: 'Partner with us · Mockingbird Arts' },
  ];
}

export default function PartnerRoute() {
  return <Partner />;
}
