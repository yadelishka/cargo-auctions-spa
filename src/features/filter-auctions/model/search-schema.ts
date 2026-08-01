import { z } from 'zod';
import type { AuctionFilters } from '@/shared/api/types';
import { DEFAULT_PAGE_SIZE } from '@/shared/config/env';
import { ALL_AUC_TYPES, ALL_STATUSES } from '@/shared/lib/dictionaries';

const statusEnum = z.enum(['planned', 'trading', 'completed', 'cancelled']);
const aucTypeEnum = z.enum(['Request', 'Up', 'Down', 'FixPrice']);
const sortEnum = z.enum(['current_price', '-current_price', 'load_date', '-load_date']);

// Tri-state boolean encoded as yes/no in the URL.
const triBool = z.enum(['yes', 'no']).optional().catch(undefined);

const numberFromString = z.coerce.number().finite().nonnegative().optional().catch(undefined);
const optionalStr = z
  .string()
  .trim()
  .min(1)
  .optional()
  .catch(undefined);

// Every field has a safe fallback via .catch so a malformed URL never throws.
export const auctionSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).catch(DEFAULT_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  sort: sortEnum.optional().catch(undefined),

  cargo_num: optionalStr,
  status: statusEnum.optional().catch(undefined),
  statuses: z.array(statusEnum).optional().catch(undefined),
  auc_type: aucTypeEnum.optional().catch(undefined),
  load_city: optionalStr,
  unload_city: optionalStr,
  load_date_from: optionalStr,
  load_date_to: optionalStr,
  is_available: triBool,
  is_bidder: triBool,
  price_from: numberFromString,
  price_to: numberFromString,
});

export type AuctionSearch = z.infer<typeof auctionSearchSchema>;

/** Never throws — returns validated search with safe fallbacks. */
export function parseAuctionSearch(raw: Record<string, unknown>): AuctionSearch {
  const result = auctionSearchSchema.safeParse(raw);
  if (result.success) return result.data;
  return auctionSearchSchema.parse({});
}

const triToBool = (v?: 'yes' | 'no'): boolean | undefined =>
  v === 'yes' ? true : v === 'no' ? false : undefined;

/** Maps validated search params to the API filter object. */
export function searchToFilters(search: AuctionSearch): AuctionFilters {
  return {
    cargo_num: search.cargo_num ?? null,
    status: search.status ?? null,
    statuses: search.statuses && search.statuses.length > 0 ? search.statuses : null,
    auc_type: search.auc_type ?? null,
    load_city: search.load_city ?? null,
    unload_city: search.unload_city ?? null,
    load_date_from: search.load_date_from ?? null,
    load_date_to: search.load_date_to ?? null,
    is_available: triToBool(search.is_available) ?? null,
    is_bidder: triToBool(search.is_bidder) ?? null,
    price_from: search.price_from ?? null,
    price_to: search.price_to ?? null,
  };
}

export const STATUS_OPTIONS = ALL_STATUSES;
export const AUC_TYPE_OPTIONS = ALL_AUC_TYPES;
