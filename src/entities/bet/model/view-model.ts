import type { Bet } from '@/shared/api/types';
import { formatDateTime, formatPrice } from '@/shared/lib/format';

export interface BetRowVM {
  uuid: string;
  carrier: string;
  rank: string;
  priceWithVat: string;
  priceNoVat: string;
  isWinner: boolean;
  isCancelled: boolean;
  isMine: boolean;
  cancelReason: string | null;
  createdAt: string;
}

export function toBetRowVM(bet: Bet): BetRowVM {
  return {
    uuid: bet.uuid,
    carrier: bet.carrier,
    rank: bet.rank != null ? `#${bet.rank}` : '—',
    priceWithVat: formatPrice(bet.price),
    priceNoVat: formatPrice(bet.price_no_vat),
    isWinner: bet.is_winner,
    isCancelled: bet.is_cancelled,
    isMine: Boolean(bet.is_mine),
    cancelReason: bet.cancel_reason ?? null,
    createdAt: formatDateTime(bet.created_at),
  };
}
