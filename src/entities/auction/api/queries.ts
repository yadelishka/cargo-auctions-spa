import { queryOptions, useQuery } from '@tanstack/react-query';
import type { AuctionListRequest } from '@/shared/api/types';
import { fetchAuctionDetail, fetchAuctionsList } from './endpoints';
import { auctionKeys } from './keys';

export function auctionsListOptions(req: AuctionListRequest) {
  return queryOptions({
    queryKey: auctionKeys.list(req),
    queryFn: ({ signal }) => fetchAuctionsList(req, signal),
    placeholderData: (prev) => prev, // keep previous page while loading next
  });
}

export function auctionDetailOptions(uuid: string) {
  return queryOptions({
    queryKey: auctionKeys.detail(uuid),
    queryFn: ({ signal }) => fetchAuctionDetail(uuid, signal),
  });
}

export function useAuctionsList(req: AuctionListRequest) {
  return useQuery(auctionsListOptions(req));
}

export function useAuctionDetail(uuid: string) {
  return useQuery(auctionDetailOptions(uuid));
}
