import { apiFetch } from '@/shared/api/http';
import type { BetsResponse, PlaceBetRequest, PlaceBetResponse } from '@/shared/api/types';

export function fetchBets(uuid: string, signal?: AbortSignal) {
  return apiFetch<BetsResponse>(`/auctions/${uuid}/bets`, { signal });
}

export function postBet(uuid: string, body: PlaceBetRequest) {
  return apiFetch<PlaceBetResponse>(`/auctions/${uuid}/bets`, { method: 'POST', body });
}
