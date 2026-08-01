import type {
  AuctionDetail, AuctionListItem, Bet, BetsResponse, MyBet, Trading,
} from '@/shared/api/types';
import type { AuctionRecord } from './model';
import {
  availablePrice, liveCurrentPrice, myActiveBet, priceNoVat, rankOf, rankedBets, userStatus,
} from './store';

function toTrading(auc: AuctionRecord): Trading {
  const hidePrice = auc.flags.no_view_cargo_price;
  const mine = myActiveBet(auc);
  return {
    can_set_bet: auc.flags.can_set_bet && auc.status === 'trading',
    has_my_bet: Boolean(mine),
    user_status: userStatus(auc),
    current_price: hidePrice ? null : liveCurrentPrice(auc),
    available_price: hidePrice ? null : availablePrice(auc),
    min_price: hidePrice ? null : auc.min_price,
    max_price: hidePrice ? null : auc.max_price,
    bid_step: auc.bid_step,
  };
}

export function toListItem(auc: AuctionRecord): AuctionListItem {
  const hidePrice = auc.flags.no_view_cargo_price;
  const load = auc.route.find((p) => p.kind === 'load');
  const unload = auc.route.find((p) => p.kind === 'unload');
  return {
    uuid: auc.uuid,
    cargo_num: auc.cargo_num,
    auc_type: auc.auc_type,
    status: auc.status,
    trading: toTrading(auc),
    load_city: load?.city ?? '—',
    unload_city: unload?.city ?? '—',
    load_date: load?.date ?? null,
    unload_date: unload?.date ?? null,
    cargo: auc.cargo,
    current_price: hidePrice ? null : liveCurrentPrice(auc),
    price_per_km: hidePrice ? null : auc.price_per_km,
    bid_step: auc.bid_step,
    currency: auc.currency,
    is_available: auc.is_available,
    is_bidder: auc.is_bidder,
  };
}

export function toDetail(auc: AuctionRecord): AuctionDetail {
  const hidePoints = auc.flags.hide_points_address_and_contacts;
  const mine = myActiveBet(auc);
  const my_bet: MyBet | null = mine
    ? { price: mine.price, rank: rankOf(auc, mine.uuid), is_winner: auc.status === 'completed' && rankOf(auc, mine.uuid) === 1 }
    : null;

  return {
    uuid: auc.uuid,
    cargo_num: auc.cargo_num,
    auc_type: auc.auc_type,
    status: auc.status,
    organizer: auc.organizer,
    contacts: hidePoints ? null : auc.contacts,
    route: auc.route.map((p) => ({
      kind: p.kind,
      city: p.city,
      address: hidePoints ? null : p.address,
      date: p.date,
    })),
    distance_km: auc.distance_km,
    cargo: auc.cargo,
    vehicle_requirements: auc.vehicle_requirements,
    payment: auc.payment,
    trading: toTrading(auc),
    my_bet,
    currency: auc.currency,
    flags: auc.flags,
  };
}

export function toBetsResponse(auc: AuctionRecord): BetsResponse {
  if (auc.flags.hide_bets_history) {
    return { items: [], participants_count: 0, hidden: true };
  }
  const ranked = rankedBets(auc);
  const rankMap = new Map(ranked.map((b, idx) => [b.uuid, idx + 1]));
  const items: Bet[] = auc.bets.map((b) => ({
    uuid: b.uuid,
    carrier: b.carrier,
    price: b.price,
    price_no_vat: priceNoVat(auc, b.price),
    rank: b.is_cancelled ? null : rankMap.get(b.uuid) ?? null,
    is_winner: auc.status === 'completed' && !b.is_cancelled && rankMap.get(b.uuid) === 1,
    is_cancelled: b.is_cancelled,
    cancel_reason: b.cancel_reason,
    is_mine: b.is_mine,
    created_at: b.created_at,
  }));
  const participants = new Set(activeCarriers(auc)).size;
  return { items, participants_count: participants, hidden: false };
}

function activeCarriers(auc: AuctionRecord): string[] {
  return auc.bets.filter((b) => !b.is_cancelled).map((b) => b.carrier);
}
