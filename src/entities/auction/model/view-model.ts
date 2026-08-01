import type { AuctionDetail, AuctionListItem, UserTradingStatus, AuctionStatus } from '@/shared/api/types';
import {
  AUCTION_STATUS_LABELS, AUC_TYPE_LABELS, BODY_TYPE_LABELS, USER_STATUS_LABELS,
} from '@/shared/lib/dictionaries';
import { formatDate, formatPrice, formatWeight } from '@/shared/lib/format';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export type PrimaryActionKind = 'place' | 'edit' | 'view' | 'disabled';
export interface PrimaryAction {
  kind: PrimaryActionKind;
  label: string;
  disabled: boolean;
}

export function statusTone(status: AuctionStatus): BadgeTone {
  switch (status) {
    case 'trading': return 'info';
    case 'completed': return 'success';
    case 'cancelled': return 'danger';
    default: return 'neutral';
  }
}

export function userStatusTone(status: UserTradingStatus): BadgeTone {
  switch (status) {
    case 'leading':
    case 'winner': return 'success';
    case 'losing': return 'warning';
    case 'loser': return 'danger';
    default: return 'neutral';
  }
}

/** Pure derivation of the card's primary action. Unit-tested. */
export function derivePrimaryAction(input: {
  canSetBet: boolean;
  hasMyBet: boolean;
  betsViewable: boolean;
}): PrimaryAction {
  if (input.canSetBet && input.hasMyBet) return { kind: 'edit', label: 'Изменить ставку', disabled: false };
  if (input.canSetBet) return { kind: 'place', label: 'Сделать ставку', disabled: false };
  if (input.betsViewable) return { kind: 'view', label: 'Смотреть ставки', disabled: false };
  return { kind: 'disabled', label: 'Недоступно', disabled: true };
}

export interface AuctionCardVM {
  uuid: string;
  cargoNum: string;
  aucTypeLabel: string;
  statusLabel: string;
  statusTone: BadgeTone;
  userStatusLabel: string;
  userStatusTone: BadgeTone;
  showUserStatus: boolean;
  route: string;
  loadDate: string;
  unloadDate: string;
  cargoName: string;
  weight: string;
  volume: string;
  bodyTypeLabel: string;
  priceHidden: boolean;
  currentPrice: string;
  pricePerKm: string;
  bidStep: string;
  hasMyBet: boolean;
  primaryAction: PrimaryAction;
}

export function toAuctionCardVM(item: AuctionListItem): AuctionCardVM {
  const priceHidden = item.current_price === null && item.trading.current_price === null;
  const betsViewable = item.status === 'trading' || item.status === 'completed';
  return {
    uuid: item.uuid,
    cargoNum: item.cargo_num,
    aucTypeLabel: AUC_TYPE_LABELS[item.auc_type],
    statusLabel: AUCTION_STATUS_LABELS[item.status],
    statusTone: statusTone(item.status),
    userStatusLabel: USER_STATUS_LABELS[item.trading.user_status],
    userStatusTone: userStatusTone(item.trading.user_status),
    showUserStatus: item.trading.user_status !== 'none',
    route: `${item.load_city} → ${item.unload_city}`,
    loadDate: formatDate(item.load_date),
    unloadDate: formatDate(item.unload_date),
    cargoName: item.cargo.name,
    weight: formatWeight(item.cargo.weight_kg),
    volume: item.cargo.volume_m3 != null ? `${item.cargo.volume_m3} м³` : '—',
    bodyTypeLabel: BODY_TYPE_LABELS[item.cargo.body_type],
    priceHidden,
    currentPrice: priceHidden ? 'Цена скрыта' : formatPrice(item.current_price, item.currency),
    pricePerKm: item.price_per_km != null ? formatPrice(item.price_per_km, item.currency) + '/км' : '—',
    bidStep: item.bid_step != null ? formatPrice(item.bid_step, item.currency) : '—',
    hasMyBet: item.trading.has_my_bet,
    primaryAction: derivePrimaryAction({
      canSetBet: item.trading.can_set_bet,
      hasMyBet: item.trading.has_my_bet,
      betsViewable,
    }),
  };
}

export interface DetailVM {
  canSetBet: boolean;
  showContacts: boolean;
  showBetsHistory: boolean;
  priceHidden: boolean;
  betsViewable: boolean;
  primaryAction: PrimaryAction;
  statusLabel: string;
  statusTone: BadgeTone;
  aucTypeLabel: string;
  userStatusLabel: string;
  userStatusTone: BadgeTone;
  showUserStatus: boolean;
}

export function toDetailVM(detail: AuctionDetail): DetailVM {
  const betsViewable = !detail.flags.hide_bets_history;
  return {
    canSetBet: detail.trading.can_set_bet,
    showContacts: !detail.flags.hide_points_address_and_contacts && detail.contacts != null,
    showBetsHistory: !detail.flags.hide_bets_history,
    priceHidden: detail.flags.no_view_cargo_price,
    betsViewable,
    primaryAction: derivePrimaryAction({
      canSetBet: detail.trading.can_set_bet,
      hasMyBet: detail.trading.has_my_bet,
      betsViewable,
    }),
    statusLabel: AUCTION_STATUS_LABELS[detail.status],
    statusTone: statusTone(detail.status),
    aucTypeLabel: AUC_TYPE_LABELS[detail.auc_type],
    userStatusLabel: USER_STATUS_LABELS[detail.trading.user_status],
    userStatusTone: userStatusTone(detail.trading.user_status),
    showUserStatus: detail.trading.user_status !== 'none',
  };
}
