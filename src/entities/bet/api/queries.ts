import { queryOptions, useQuery } from '@tanstack/react-query';
import { auctionKeys } from '@/entities/auction/api/keys';
import { fetchBets } from './endpoints';

export function betsOptions(uuid: string) {
  return queryOptions({
    queryKey: auctionKeys.bets(uuid),
    queryFn: ({ signal }) => fetchBets(uuid, signal),
  });
}

export function useAuctionBets(uuid: string) {
  return useQuery(betsOptions(uuid));
}
