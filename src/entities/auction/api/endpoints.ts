import { apiFetch } from '@/shared/api/http';
import type { AuctionDetail, AuctionListRequest, AuctionListResponse } from '@/shared/api/types';

export function fetchAuctionsList(req: AuctionListRequest, signal?: AbortSignal) {
  return apiFetch<AuctionListResponse>('/auctions/list', { method: 'POST', body: req, signal });
}

export function fetchAuctionDetail(uuid: string, signal?: AbortSignal) {
  return apiFetch<AuctionDetail>(`/auctions/${uuid}`, { signal });
}
