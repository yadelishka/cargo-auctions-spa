import { getRouteApi, Link, Outlet } from '@tanstack/react-router';
import { useAuctionDetail } from '@/entities/auction/api/queries';
import { DEFAULT_PAGE_SIZE } from '@/shared/config/env';
import { useAuctionBets } from '@/entities/bet/api/queries';
import { CardSkeleton } from '@/shared/ui/Skeleton.component';
import { ErrorState } from '@/shared/ui/States.component';
import { AuctionDetailView } from '@/widgets/auction-detail/AuctionDetailView.component';
import { BetsTable } from '@/widgets/bets-table/BetsTable.component';

const routeApi = getRouteApi('/auctions/$auctionUuid');

export function AuctionDetailPage() {
  const { auctionUuid } = routeApi.useParams();
  const detailQuery = useAuctionDetail(auctionUuid);
  const betsQuery = useAuctionBets(auctionUuid);

  return (
    <div>
      <Link to="/" search={{ page: 1, page_size: DEFAULT_PAGE_SIZE }} className="back-link">← К списку аукционов</Link>

      {detailQuery.isError ? (
        <ErrorState title="Аукцион не найден или не загрузился" onRetry={() => detailQuery.refetch()} />
      ) : detailQuery.isLoading || !detailQuery.data ? (
        <CardSkeleton />
      ) : (
        <div className="detail">
          <div>
            <AuctionDetailView detail={detailQuery.data} />
          </div>
          <div>
            <section className="section">
              <h3>Ставки</h3>
              {betsQuery.isError ? (
                <ErrorState title="Ошибка загрузки ставок" onRetry={() => betsQuery.refetch()} />
              ) : betsQuery.isLoading || !betsQuery.data ? (
                <CardSkeleton />
              ) : (
                <BetsTable data={betsQuery.data} />
              )}
            </section>
          </div>
        </div>
      )}

      {/* Bet modal opens by URL: /auctions/:uuid/bet */}
      <Outlet />
    </div>
  );
}
