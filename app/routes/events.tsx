import { EventsIndex } from '../../src/pages/EventsIndex';
import { getEventPrograms, getEventsList } from '../../src/lib/sanity';
import { todayInAustin } from '../../src/lib/today';
import type { Route } from './+types/events';

export async function loader() {
  const today = todayInAustin();
  const [{ upcoming, past }, programs] = await Promise.all([
    getEventsList(today),
    getEventPrograms(),
  ]);
  return { upcoming, past, programs };
}

export function meta() {
  return [
    { title: 'Events · Mockingbird Arts' },
    {
      name: 'description',
      content:
        'What is coming up at Mockingbird Arts, and everything we have gathered for since 2021.',
    },
  ];
}

export default function EventsPage({ loaderData }: Route.ComponentProps) {
  const { upcoming, past, programs } = loaderData;
  return <EventsIndex upcoming={upcoming} past={past} programs={programs} />;
}
