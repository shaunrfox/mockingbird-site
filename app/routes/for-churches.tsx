import { ForChurches } from '../../src/pages/Partner';

export function meta() {
  return [
    { title: 'For churches · Mockingbird Arts' },
    {
      name: 'description',
      content:
        'Mockingbird Arts is a partner for your church’s artists: send your artists, host us, invite us in, or support the work.',
    },
    { property: 'og:title', content: 'For churches · Mockingbird Arts' },
  ];
}

export default function ForChurchesRoute() {
  return <ForChurches />;
}
