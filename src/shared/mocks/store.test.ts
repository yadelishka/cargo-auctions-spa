import { describe, expect, it } from 'vitest';
import type { AuctionRecord } from './model';
import { MY_CARRIER } from './model';
import { MockConflictError, MockValidationError, liveCurrentPrice, placeBet, userStatus } from './store';

function makeRecord(overrides: Partial<AuctionRecord> = {}): AuctionRecord {
  return {
    uuid: 'a1',
    cargo_num: 'A-1',
    auc_type: 'Down',
    status: 'trading',
    currency: 'RUB',
    organizer: { name: 'Org', inn: null, rating: null },
    contacts: null,
    route: [
      { kind: 'load', city: 'Москва', address: null, date: '2026-08-01' },
      { kind: 'unload', city: 'Казань', address: null, date: '2026-08-03' },
    ],
    distance_km: 800,
    cargo: { name: 'Груз', weight_kg: 18000, volume_m3: 80, body_type: 'tent' },
    vehicle_requirements: null,
    payment: { vat_included: true, delay_days: 15, terms: null },
    start_price: 120000,
    current_price: 120000,
    min_price: 90000,
    max_price: 120000,
    bid_step: 2000,
    price_per_km: 150,
    is_available: true,
    is_bidder: false,
    flags: { can_set_bet: true, hide_bets_history: false, hide_points_address_and_contacts: false, no_view_cargo_price: false },
    bets: [],
    ...overrides,
  };
}

describe('placeBet (MSW store mutation)', () => {
  it('adds my bet, updates current price and makes me leading', () => {
    const auc = makeRecord({
      bets: [{ uuid: 'b1', carrier: 'ООО Другой', price: 118000, is_cancelled: false, cancel_reason: null, is_mine: false, created_at: '' }],
    });
    placeBet(auc, 116000);
    expect(auc.bets.some((b) => b.is_mine)).toBe(true);
    expect(liveCurrentPrice(auc)).toBe(116000); // lower is better for Down
    expect(userStatus(auc)).toBe('leading');
    expect(auc.is_bidder).toBe(true);
  });

  it('updates the existing bet instead of duplicating', () => {
    const auc = makeRecord({
      bets: [{ uuid: 'mine', carrier: MY_CARRIER, price: 118000, is_cancelled: false, cancel_reason: null, is_mine: true, created_at: '' }],
    });
    placeBet(auc, 114000);
    const mine = auc.bets.filter((b) => b.is_mine);
    expect(mine).toHaveLength(1);
    expect(mine[0].price).toBe(114000);
  });

  it('throws validation error when step is violated', () => {
    const auc = makeRecord();
    expect(() => placeBet(auc, 119000)).toThrow(MockValidationError);
  });

  it('throws conflict when bidding is disabled', () => {
    const auc = makeRecord({ flags: { can_set_bet: false, hide_bets_history: false, hide_points_address_and_contacts: false, no_view_cargo_price: false } });
    expect(() => placeBet(auc, 118000)).toThrow(MockConflictError);
  });
});
