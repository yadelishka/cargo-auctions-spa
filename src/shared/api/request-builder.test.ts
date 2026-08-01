import { describe, expect, it } from 'vitest';
import { buildListRequest, cleanFilters } from './request-builder';

describe('cleanFilters', () => {
  it('strips null, undefined, empty string and empty array', () => {
    const out = cleanFilters({
      cargo_num: '',
      status: null,
      statuses: [],
      auc_type: 'Down',
      load_city: 'Москва',
      price_from: 0,
    });
    expect(out).toEqual({ auc_type: 'Down', load_city: 'Москва', price_from: 0 });
  });

  it('returns empty object for undefined input', () => {
    expect(cleanFilters(undefined)).toEqual({});
  });
});

describe('buildListRequest', () => {
  it('omits filters key when there are no active filters', () => {
    const req = buildListRequest({ pagination: { page: 1, page_size: 12 } });
    expect(req).toEqual({ pagination: { page: 1, page_size: 12 } });
    expect(req.filters).toBeUndefined();
  });

  it('includes cleaned filters and sort', () => {
    const req = buildListRequest({
      pagination: { page: 2, page_size: 20 },
      filters: { cargo_num: 'A-1000', status: null },
      sort: '-current_price',
    });
    expect(req).toEqual({
      pagination: { page: 2, page_size: 20 },
      filters: { cargo_num: 'A-1000' },
      sort: '-current_price',
    });
  });
});
