import { FirstTime } from '../../src/pages/FirstTime';
import { getPrograms } from '../../src/lib/sanity';
import { todayInAustin } from '../../src/lib/today';
import type { Route } from './+types/first-time';

export async function loader() {
  const today = todayInAustin();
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
