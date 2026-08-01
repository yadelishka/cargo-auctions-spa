import { getRouteApi } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { auctionDetailOptions, useAuctionsList } from '@/entities/auction/api/queries';
import { buildListRequest } from '@/shared/api/request-builder';
import { CardSkeleton } from '@/shared/ui/Skeleton.component';
import { EmptyState, ErrorState } from '@/shared/ui/States.component';
import { Button } from '@/shared/ui/Button.component';
import { FiltersPanel } from '@/features/filter-auctions/ui/FiltersPanel.component';
import {
  searchToFilters, type AuctionSearch,
} from '@/features/filter-auctions/model/search-schema';
import { AuctionCard } from '@/widgets/auction-card/AuctionCard.component';

const routeApi = getRouteApi('/');

export function AuctionsListPage() {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const qc = useQueryClient();

  const request = buildListRequest({
    pagination: { page: search.page, page_size: search.page_size },
    filters: searchToFilters(search),
    sort: search.sort ?? null,
  });

  const query = useAuctionsList(request);

  const patchFilters = (patch: Partial<AuctionSearch>) => {
    navigate({ search: (prev) => ({ ...prev, ...patch, page: 1 }) });
  };
  const resetFilters = () => {
    navigate({ search: { page: 1, page_size: search.page_size } });
  };
  const goToPage = (page: number) => {
    navigate({ search: (prev) => ({ ...prev, page }) });
  };
  const prefetch = (uuid: string) => {
    qc.prefetchQuery(auctionDetailOptions(uuid));
  };

  const data = query.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <div>
      <FiltersPanel value={search} onChange={patchFilters} onReset={resetFilters} />

      {query.isError ? (
        <ErrorState title="Не удалось загрузить аукционы" onRetry={() => query.refetch()} />
      ) : query.isLoading ? (
        <div className="grid">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : data && data.items.length === 0 ? (
        <EmptyState title="Ничего не найдено" hint="Измените или сбросьте фильтры." />
      ) : data ? (
        <>
          <div className="grid" style={{ opacity: query.isPlaceholderData ? 0.6 : 1 }}>
            {data.items.map((item) => (
              <AuctionCard key={item.uuid} item={item} onPrefetch={prefetch} />
            ))}
          </div>
          <div className="pagination">
            <Button variant="secondary" disabled={search.page <= 1} onClick={() => goToPage(search.page - 1)}>← Назад</Button>
            <span className="muted">Страница {data.page} из {totalPages} · всего {data.total}</span>
            <Button variant="secondary" disabled={search.page >= totalPages} onClick={() => goToPage(search.page + 1)}>Вперёд →</Button>
          </div>
        </>
      ) : null}
    </div>
  );
}
