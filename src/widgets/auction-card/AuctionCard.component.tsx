import { Link } from '@tanstack/react-router';
import type { AuctionListItem } from '@/shared/api/types';
import { Badge } from '@/shared/ui/Badge.component';
import { Button } from '@/shared/ui/Button.component';
import { toAuctionCardVM } from '@/entities/auction/model/view-model';

interface Props {
  item: AuctionListItem;
  onPrefetch?: (uuid: string) => void;
}

export function AuctionCard({ item, onPrefetch }: Props) {
  const vm = toAuctionCardVM(item);
  const prefetch = () => onPrefetch?.(item.uuid);

  return (
    <div className="card" onMouseEnter={prefetch} onFocus={prefetch}>
      <div className="card__top">
        <div>
          <div className="card__num">
            <Link to="/auctions/$auctionUuid" params={{ auctionUuid: item.uuid }} preload="intent">
              {vm.cargoNum}
            </Link>
          </div>
          <div className="card__badges" style={{ marginTop: 4 }}>
            <Badge tone="neutral">{vm.aucTypeLabel}</Badge>
            <Badge tone={vm.statusTone}>{vm.statusLabel}</Badge>
            {vm.showUserStatus ? <Badge tone={vm.userStatusTone}>{vm.userStatusLabel}</Badge> : null}
          </div>
        </div>
        {vm.hasMyBet ? <Badge tone="info">Моя ставка</Badge> : null}
      </div>

      <div className="card__route">{vm.route}</div>
      <div className="card__row"><span>Погрузка / выгрузка</span><b>{vm.loadDate} → {vm.unloadDate}</b></div>
      <div className="card__row"><span>Груз</span><b>{vm.cargoName}</b></div>
      <div className="card__row"><span>Вес / объём</span><b>{vm.weight} · {vm.volume}</b></div>
      <div className="card__row"><span>Кузов</span><b>{vm.bodyTypeLabel}</b></div>
      <div className="card__row"><span>Цена за км / шаг</span><b>{vm.pricePerKm} · {vm.bidStep}</b></div>

      <div className="card__price">{vm.currentPrice}</div>

      <div className="card__actions">
        {vm.primaryAction.kind === 'place' || vm.primaryAction.kind === 'edit' ? (
          <Link to="/auctions/$auctionUuid/bet" params={{ auctionUuid: item.uuid }}>
            <Button>{vm.primaryAction.label}</Button>
          </Link>
        ) : vm.primaryAction.kind === 'view' ? (
          <Link to="/auctions/$auctionUuid" params={{ auctionUuid: item.uuid }} preload="intent">
            <Button variant="secondary">{vm.primaryAction.label}</Button>
          </Link>
        ) : (
          <Button disabled>{vm.primaryAction.label}</Button>
        )}
      </div>
    </div>
  );
}
