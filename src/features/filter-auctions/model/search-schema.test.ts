import { describe, expect, it } from 'vitest';
import { parseAuctionSearch, searchToFilters } from './search-schema';

describe('parseAuctionSearch', () => {
  it('applies safe defaults on empty input', () => {
    const s = parseAuctionSearch({});
    expect(s.page).toBe(1);
    expect(s.page_size).toBeGreaterThan(0);
  });

  it('falls back on malformed values instead of throwing', () => {
    const s = parseAuctionSearch({ page: 'abc', status: 'nonsense', price_from: 'x' });
    expect(s.page).toBe(1);
    expect(s.status).toBeUndefined();
    expect(s.price_from).toBeUndefined();
  });

  it('coerces numeric strings and keeps valid enums', () => {
    const s = parseAuctionSearch({ page: '3', status: 'trading', auc_type: 'Down' });
    expect(s.page).toBe(3);
    expect(s.status).toBe('trading');
    expect(s.auc_type).toBe('Down');
  });
});

describe('searchToFilters', () => {
  it('maps tri-state booleans and drops empties', () => {
    const filters = searchToFilters(parseAuctionSearch({ is_available: 'yes', is_bidder: 'no' }));
    expect(filters.is_available).toBe(true);
    expect(filters.is_bidder).toBe(false);
    expect(filters.cargo_num).toBeNull();
  });
});
