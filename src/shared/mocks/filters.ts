import type { AuctionFilters } from '@/shared/api/types';
import type { AuctionRecord } from './model';
import { liveCurrentPrice } from './store';

export function applyFilters(records: AuctionRecord[], f: AuctionFilters = {}): AuctionRecord[] {
  return records.filter((a) => {
    const load = a.route.find((p) => p.kind === 'load');
    const unload = a.route.find((p) => p.kind === 'unload');
    const price = liveCurrentPrice(a);

    if (f.cargo_num && !a.cargo_num.toLowerCase().includes(f.cargo_num.toLowerCase())) return false;
    if (f.status && a.status !== f.status) return false;
    if (f.statuses && f.statuses.length > 0 && !f.statuses.includes(a.status)) return false;
    if (f.auc_type && a.auc_type !== f.auc_type) return false;
    if (f.load_city && load?.city !== f.load_city) return false;
    if (f.unload_city && unload?.city !== f.unload_city) return false;
    if (f.load_date_from && (!load?.date || load.date < f.load_date_from)) return false;
    if (f.load_date_to && (!load?.date || load.date > f.load_date_to)) return false;
    if (f.is_available != null && a.is_available !== f.is_available) return false;
    if (f.is_bidder != null && a.is_bidder !== f.is_bidder) return false;
    if (f.price_from != null && (price == null || price < f.price_from)) return false;
    if (f.price_to != null && (price == null || price > f.price_to)) return false;
    return true;
  });
}
