import Home from '../../src/pages/Home';
import { getHomeContent } from '../../src/lib/sanity';
import { todayInAustin } from '../../src/lib/today';
import type { Route } from './+types/home';

export async function loader() {
  const today = todayInAustin();
  return await getHomeContent(today);
}

export default function HomeRoute({ loaderData }: Route.ComponentProps) {
  return (
    <Home
      featuredEvent={loaderData.featuredEvent}
      upcoming={loaderData.upcoming}
      programs={loaderData.programs}
    />
  );
}
