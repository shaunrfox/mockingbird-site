import { EventDetailPage } from '../../src/components/EventDetail';
import { eventMeta } from '../../src/lib/event-format';
import { getStandaloneEvent } from '../../src/lib/sanity';
import { todayInAustin } from '../../src/lib/today';
import type { Route } from './+types/standalone-event';

export async function loader({ params }: Route.LoaderArgs) {
  const today = todayInAustin();
  const event = await getStandaloneEvent(params.slug, today);
  if (!event) throw new Response('Not found', { status: 404 });
  // Pages are built ahead of time. The build time lets the browser start
  // from the same signup state that the build wrote into the HTML.
  return { event, builtAt: new Date().toISOString() };
}

export function meta({ data }: Route.MetaArgs) {
  return eventMeta(data?.event);
}

export default function StandaloneEvent({ loaderData }: Route.ComponentProps) {
  return <EventDetailPage event={loaderData.event} builtAt={loaderData.builtAt} />;
}
