import { EventsIndex } from '../../src/pages/EventsIndex';
import { getEventPrograms, getEventsList } from '../../src/lib/sanity';
import { todayInAustin } from '../../src/lib/today';
import type { Route } from './+types/events-program';

export async function loader({ params }: Route.LoaderArgs) {
  const today = todayInAustin();
  const [{ upcoming, past }, programs] = await Promise.all([
    getEventsList(today),
    getEventPrograms(),
  ]);
  const current = programs.find((p) => p.slug === params.slug);
  if (!current) throw new Response('Not found', { status: 404 });
  const mine = (e: { programSlug?: string }) => e.programSlug === current.slug;
  return { upcoming: upcoming.filter(mine), past: past.filter(mine), programs, current };
}

export function meta({ data }: Route.MetaArgs) {
  const name = data?.current.name;
  if (!name) return [{ title: 'Events · Mockingbird Arts' }];
  return [
    { title: `${name} · Events · Mockingbird Arts` },
    { name: 'description', content: `Upcoming and past ${name} dates at Mockingbird Arts.` },
  ];
}

export default function EventsByProgram({ loaderData }: Route.ComponentProps) {
  const { upcoming, past, programs, current } = loaderData;
  return <EventsIndex upcoming={upcoming} past={past} programs={programs} current={current} />;
}
