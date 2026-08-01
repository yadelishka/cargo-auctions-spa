import type { AuctionListRequest } from '@/shared/api/types';

export const auctionKeys = {
  all: ['auctions'] as const,
  lists: () => [...auctionKeys.all, 'list'] as const,
  list: (req: AuctionListRequest) => [...auctionKeys.lists(), req] as const,
  detail: (uuid: string) => [...auctionKeys.all, 'detail', uuid] as const,
  bets: (uuid: string) => [...auctionKeys.all, 'bets', uuid] as const,
};
