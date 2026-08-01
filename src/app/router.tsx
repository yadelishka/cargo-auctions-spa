import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { parseAuctionSearch } from '@/features/filter-auctions/model/search-schema';
import { AuctionsListPage } from '@/pages/auctions-list/AuctionsListPage.component';
import { AuctionDetailPage } from '@/pages/auction-detail/AuctionDetailPage.component';
import { BetModalPage } from '@/pages/place-bet/BetModalPage.component';
import { RootLayout } from './root-layout.component';

const rootRoute = createRootRoute({ component: RootLayout });

const listRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: (search: Record<string, unknown>) => parseAuctionSearch(search),
  component: AuctionsListPage,
});

const detailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'auctions/$auctionUuid',
  component: AuctionDetailPage,
});

const betRoute = createRoute({
  getParentRoute: () => detailRoute,
  path: 'bet',
  component: BetModalPage,
});

const routeTree = rootRoute.addChildren([
  listRoute,
  detailRoute.addChildren([betRoute]),
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
