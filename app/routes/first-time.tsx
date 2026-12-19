import { FirstTime } from '../../src/pages/FirstTime';
import { getPrograms } from '../../src/lib/sanity';
import type { Route } from './+types/first-time';

export async function loader() {
  const today = new Date().toISOString().slice(0, 10);
  return { programs: await getPrograms(today) };
}

export function meta() {
  return [
    { title: 'First time here · Mockingbird Arts' },
    {
      name: 'description',
      content:
        'New to Mockingbird Arts? Three good places to start, and what to expect at your first gathering.',
    },
    { property: 'og:title', content: 'First time here · Mockingbird Arts' },
  ];
}

export default function FirstTimeRoute({ loaderData }: Route.ComponentProps) {
  return <FirstTime programs={loaderData.programs} />;
}
