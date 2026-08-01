import { Link } from '@tanstack/react-router';
import type { AuctionDetail } from '@/shared/api/types';
import { BODY_TYPE_LABELS } from '@/shared/lib/dictionaries';
import { formatDate, formatPrice, formatWeight } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge.component';
import { Button } from '@/shared/ui/Button.component';
import { toDetailVM } from '@/entities/auction/model/view-model';

export function AuctionDetailView({ detail }: { detail: AuctionDetail }) {
  const vm = toDetailVM(detail);
  const t = detail.trading;

  return (
    <div>
      <div className="card__top">
        <div>
          <h2 className="app__title">Заявка {detail.cargo_num}</h2>
          <div className="card__badges" style={{ marginTop: 6 }}>
            <Badge tone="neutral">{vm.aucTypeLabel}</Badge>
            <Badge tone={vm.statusTone}>{vm.statusLabel}</Badge>
            {vm.showUserStatus ? <Badge tone={vm.userStatusTone}>{vm.userStatusLabel}</Badge> : null}
          </div>
        </div>
        <div>
          {vm.primaryAction.kind === 'place' || vm.primaryAction.kind === 'edit' ? (
            <Link to="/auctions/$auctionUuid/bet" params={{ auctionUuid: detail.uuid }}>
              <Button>{vm.primaryAction.label}</Button>
            </Link>
          ) : (
            <Button disabled={vm.primaryAction.disabled}>{vm.primaryAction.label}</Button>
          )}
        </div>
      </div>

      <section className="section">
        <h3>Параметры торгов</h3>
        <dl className="dl">
          <dt>Текущая цена</dt><dd>{vm.priceHidden ? 'скрыта' : formatPrice(t.current_price, detail.currency)}</dd>
          <dt>Доступная цена</dt><dd>{vm.priceHidden ? 'скрыта' : formatPrice(t.available_price, detail.currency)}</dd>
          <dt>Мин / Макс</dt><dd>{formatPrice(t.min_price, detail.currency)} / {formatPrice(t.max_price, detail.currency)}</dd>
          <dt>Шаг ставки</dt><dd>{formatPrice(t.bid_step, detail.currency)}</dd>
          <dt>Моя ставка</dt>
          <dd>{detail.my_bet ? `${formatPrice(detail.my_bet.price, detail.currency)} (место ${detail.my_bet.rank ?? '—'})` : 'нет'}</dd>
        </dl>
      </section>

      <section className="section">
        <h3>Маршрут</h3>
        <dl className="dl">
          {detail.route.map((p, i) => (
            <div key={i} style={{ display: 'contents' }}>
              <dt>{p.kind === 'load' ? 'Погрузка' : 'Выгрузка'}</dt>
              <dd>{p.city}{p.address ? `, ${p.address}` : ''} · {formatDate(p.date)}</dd>
            </div>
          ))}
          <dt>Расстояние</dt><dd>{detail.distance_km != null ? `${detail.distance_km} км` : '—'}</dd>
        </dl>
      </section>

      <section className="section">
        <h3>Груз и требования к ТС</h3>
        <dl className="dl">
          <dt>Груз</dt><dd>{detail.cargo.name}</dd>
          <dt>Вес / объём</dt><dd>{formatWeight(detail.cargo.weight_kg)} · {detail.cargo.volume_m3 != null ? `${detail.cargo.volume_m3} м³` : '—'}</dd>
          <dt>Тип кузова</dt><dd>{BODY_TYPE_LABELS[detail.cargo.body_type]}</dd>
          <dt>Требования</dt>
          <dd>
            {detail.vehicle_requirements?.body_types?.map((b) => BODY_TYPE_LABELS[b]).join(', ') || '—'}
            {detail.vehicle_requirements?.temperature_mode ? ` · режим ${detail.vehicle_requirements.temperature_mode}` : ''}
          </dd>
        </dl>
      </section>

      <section className="section">
        <h3>Оплата</h3>
        <dl className="dl">
          <dt>НДС</dt><dd>{detail.payment.vat_included ? 'включён' : 'без НДС'}</dd>
          <dt>Отсрочка</dt><dd>{detail.payment.delay_days != null ? `${detail.payment.delay_days} дн.` : '—'}</dd>
          <dt>Условия</dt><dd>{detail.payment.terms ?? '—'}</dd>
        </dl>
      </section>

      <section className="section">
        <h3>Организатор</h3>
        <dl className="dl">
          <dt>Компания</dt><dd>{detail.organizer.name}</dd>
          <dt>ИНН</dt><dd>{detail.organizer.inn ?? '—'}</dd>
          <dt>Рейтинг</dt><dd>{detail.organizer.rating ?? '—'}</dd>
        </dl>
        {vm.showContacts ? (
          <dl className="dl" style={{ marginTop: 8 }}>
            <dt>Контакт</dt><dd>{detail.contacts?.person ?? '—'}</dd>
            <dt>Телефон</dt><dd>{detail.contacts?.phone ?? '—'}</dd>
            <dt>Email</dt><dd>{detail.contacts?.email ?? '—'}</dd>
          </dl>
        ) : (
          <p className="muted" style={{ marginBottom: 0 }}>Контакты и адреса скрыты организатором.</p>
        )}
      </section>
    </div>
  );
}
