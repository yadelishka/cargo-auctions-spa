import type { AuctionFilters, AuctionListRequest, PaginationRequest, SortField } from './types';

/**
 * Builds the POST /auctions/list request body from UI state.
 * Strips null/undefined/empty filter values so the contract stays clean.
 */
export function buildListRequest(input: {
  pagination: PaginationRequest;
  filters?: AuctionFilters | null;
  sort?: SortField | null;
}): AuctionListRequest {
  const filters = cleanFilters(input.filters ?? undefined);
  const req: AuctionListRequest = { pagination: input.pagination };
  if (Object.keys(filters).length > 0) req.filters = filters;
  if (input.sort) req.sort = input.sort;
  return req;
}

export function cleanFilters(filters?: AuctionFilters): AuctionFilters {
  if (!filters) return {};
  const out: AuctionFilters = {};
  (Object.keys(filters) as (keyof AuctionFilters)[]).forEach((key) => {
    const value = filters[key];
    if (value === null || value === undefined) return;
    if (typeof value === 'string' && value.trim() === '') return;
    if (Array.isArray(value) && value.length === 0) return;
    // @ts-expect-error index write with narrowed value
    out[key] = value;
  });
  return out;
}
