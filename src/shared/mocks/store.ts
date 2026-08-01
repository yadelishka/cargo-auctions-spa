import type { UserTradingStatus, ValidationErrorItem } from '@/shared/api/types';
import { MY_CARRIER, VAT_RATE, type AuctionRecord, type BetRecord } from './model';

export class MockValidationError extends Error {
  detail: ValidationErrorItem[];
  constructor(detail: ValidationErrorItem[]) {
    super('validation error');
    this.detail = detail;
  }
}
export class MockConflictError extends Error {}

const uuid = () => `bet-${Math.random().toString(16).slice(2, 10)}-${Date.now().toString(16)}`;

/** Lower price is better for every type except Up. */
export function lowerIsBetter(auc: AuctionRecord): boolean {
  return auc.auc_type !== 'Up';
}

export function activeBets(auc: AuctionRecord): BetRecord[] {
  return auc.bets.filter((b) => !b.is_cancelled);
}

/** Bets sorted best-first, used for ranking. */
export function rankedBets(auc: AuctionRecord): BetRecord[] {
  const asc = lowerIsBetter(auc);
  return [...activeBets(auc)].sort((a, b) => (asc ? a.price - b.price : b.price - a.price));
}

export function rankOf(auc: AuctionRecord, betUuid: string): number | null {
  const idx = rankedBets(auc).findIndex((b) => b.uuid === betUuid);
  return idx === -1 ? null : idx + 1;
}

export function liveCurrentPrice(auc: AuctionRecord): number | null {
  if (auc.auc_type === 'FixPrice') return auc.start_price;
  const ranked = rankedBets(auc);
  if (ranked.length > 0) return ranked[0].price;
  return auc.start_price;
}

export function availablePrice(auc: AuctionRecord): number | null {
  const current = liveCurrentPrice(auc);
  const step = auc.bid_step ?? 0;
  switch (auc.auc_type) {
    case 'Down':
      return current === null ? null : current - step;
    case 'Up':
      return current === null ? null : current + step;
    case 'Request':
      return auc.min_price ?? current;
    case 'FixPrice':
      return auc.start_price;
  }
}

export function myActiveBet(auc: AuctionRecord): BetRecord | undefined {
  return activeBets(auc).find((b) => b.is_mine);
}

export function userStatus(auc: AuctionRecord): UserTradingStatus {
  const mine = myActiveBet(auc);
  if (!mine) return 'none';
  if (auc.status === 'cancelled' || auc.status === 'planned') return 'none';
  const rank = rankOf(auc, mine.uuid);
  const isTop = rank === 1;
  if (auc.status === 'completed') return isTop ? 'winner' : 'loser';
  return isTop ? 'leading' : 'losing';
}

function stepMultiple(delta: number, step: number): boolean {
  if (!step) return true;
  const r = Math.abs(delta) % step;
  return r < 1e-6 || Math.abs(r - step) < 1e-6;
}

/** Validate a proposed price against the auction contract. Throws MockValidationError. */
export function validatePrice(auc: AuctionRecord, price: number): void {
  const errs: ValidationErrorItem[] = [];
  const push = (msg: string, type = 'value_error') =>
    errs.push({ loc: ['body', 'price'], msg, type });

  if (typeof price !== 'number' || Number.isNaN(price)) push('Цена обязательна', 'type_error.number');
  else if (price <= 0) push('Цена должна быть больше 0', 'value_error.number.not_gt');

  if (errs.length === 0) {
    const current = liveCurrentPrice(auc) ?? auc.start_price;
    const step = auc.bid_step ?? 0;
    if (auc.min_price != null && price < auc.min_price) push(`Минимальная цена: ${auc.min_price}`);
    if (auc.max_price != null && price > auc.max_price) push(`Максимальная цена: ${auc.max_price}`);

    switch (auc.auc_type) {
      case 'Down':
        if (price > current) push(`Ставка должна быть не выше текущей цены ${current}`);
        else if (!stepMultiple(current - price, step)) push(`Шаг ставки: ${step}`);
        break;
      case 'Up':
        if (price < current) push(`Ставка должна быть не ниже текущей цены ${current}`);
        else if (!stepMultiple(price - current, step)) push(`Шаг ставки: ${step}`);
        break;
      case 'Request':
        if (auc.min_price != null && !stepMultiple(price - auc.min_price, step))
          push(`Шаг ставки: ${step}`);
        break;
      case 'FixPrice':
        if (price !== auc.start_price) push(`Для фикс-цены ставка должна равняться ${auc.start_price}`);
        break;
    }
  }

  if (errs.length > 0) throw new MockValidationError(errs);
}

/** Places (or updates) the current user's bet. Mutates the record. */
export function placeBet(auc: AuctionRecord, price: number): BetRecord {
  if (!auc.flags.can_set_bet) throw new MockConflictError('Ставки для этого аукциона недоступны');
  if (auc.status !== 'trading') throw new MockConflictError('Аукцион не в статусе торгов');

  validatePrice(auc, price);

  const existing = myActiveBet(auc);
  let bet: BetRecord;
  if (existing) {
    existing.price = price;
    existing.created_at = new Date().toISOString();
    bet = existing;
  } else {
    bet = {
      uuid: uuid(),
      carrier: MY_CARRIER,
      price,
      is_cancelled: false,
      cancel_reason: null,
      is_mine: true,
      created_at: new Date().toISOString(),
    };
    auc.bets.push(bet);
  }

  // Recompute derived state.
  auc.current_price = liveCurrentPrice(auc);
  auc.is_bidder = true;
  return bet;
}

export function priceNoVat(auc: AuctionRecord, priceWithVat: number): number {
  return auc.payment.vat_included ? Math.round(priceWithVat / (1 + VAT_RATE)) : priceWithVat;
}
