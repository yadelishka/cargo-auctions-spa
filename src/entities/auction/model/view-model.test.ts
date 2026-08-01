import { describe, expect, it } from 'vitest';
import type { AuctionListItem } from '@/shared/api/types';
import { derivePrimaryAction, toAuctionCardVM } from './view-model';

describe('derivePrimaryAction', () => {
  it('edit when can bet and already has a bet', () => {
    expect(derivePrimaryAction({ canSetBet: true, hasMyBet: true, betsViewable: true }).kind).toBe('edit');
  });
  it('place when can bet without a bet', () => {
    expect(derivePrimaryAction({ canSetBet: true, hasMyBet: false, betsViewable: true }).kind).toBe('place');
  });
  it('view when cannot bet but bets are viewable', () => {
    expect(derivePrimaryAction({ canSetBet: false, hasMyBet: false, betsViewable: true }).kind).toBe('view');
  });
  it('disabled when cannot bet and bets not viewable', () => {
    const a = derivePrimaryAction({ canSetBet: false, hasMyBet: false, betsViewable: false });
    expect(a.kind).toBe('disabled');
    expect(a.disabled).toBe(true);
  });
});

const baseItem: AuctionListItem = {
  uuid: 'u1',
  cargo_num: 'A-1',
  auc_type: 'Down',
  status: 'trading',
  trading: { can_set_bet: true, has_my_bet: false, user_status: 'none', current_price: 100, available_price: 98, min_price: 80, max_price: 100, bid_step: 2 },
  load_city: 'Москва',
  unload_city: 'Казань',
  load_date: '2026-08-01',
  unload_date: '2026-08-03',
  cargo: { name: 'Груз', weight_kg: 18000, volume_m3: 82, body_type: 'tent' },
  current_price: 100,
  price_per_km: 60,
  bid_step: 2,
  currency: 'RUB',
  is_available: true,
  is_bidder: false,
};

describe('toAuctionCardVM', () => {
  it('renders route and shows place action', () => {
    const vm = toAuctionCardVM(baseItem);
    expect(vm.route).toBe('Москва → Казань');
    expect(vm.priceHidden).toBe(false);
    expect(vm.primaryAction.kind).toBe('place');
    expect(vm.showUserStatus).toBe(false);
  });

  it('marks price hidden when both prices are null', () => {
    const vm = toAuctionCardVM({
      ...baseItem,
      current_price: null,
      trading: { ...baseItem.trading, current_price: null, user_status: 'leading', has_my_bet: true },
    });
    expect(vm.priceHidden).toBe(true);
    expect(vm.currentPrice).toBe('Цена скрыта');
    expect(vm.showUserStatus).toBe(true);
    expect(vm.primaryAction.kind).toBe('edit');
  });
});
