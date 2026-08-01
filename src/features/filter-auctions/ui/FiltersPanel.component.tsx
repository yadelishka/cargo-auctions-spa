import type { AuctionStatus } from '@/shared/api/types';
import { AUCTION_STATUS_LABELS, AUC_TYPE_LABELS, CITIES } from '@/shared/lib/dictionaries';
import { Button } from '@/shared/ui/Button.component';
import { Field } from '@/shared/ui/Field.component';
import { AUC_TYPE_OPTIONS, STATUS_OPTIONS, type AuctionSearch } from '../model/search-schema';

interface Props {
  value: AuctionSearch;
  onChange: (patch: Partial<AuctionSearch>) => void;
  onReset: () => void;
}

export function FiltersPanel({ value, onChange, onReset }: Props) {
  const toggleStatus = (s: AuctionStatus, checked: boolean) => {
    const set = new Set(value.statuses ?? []);
    if (checked) set.add(s); else set.delete(s);
    const next = Array.from(set);
    onChange({ statuses: next.length ? next : undefined });
  };

  return (
    <div className="filters">
      <div className="filters__grid">
        <Field label="Номер заявки">
          <input
            value={value.cargo_num ?? ''}
            placeholder="A-1000"
            onChange={(e) => onChange({ cargo_num: e.target.value || undefined })}
          />
        </Field>

        <Field label="Статус">
          <select
            value={value.status ?? ''}
            onChange={(e) => onChange({ status: (e.target.value || undefined) as AuctionStatus | undefined })}
          >
            <option value="">Любой</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{AUCTION_STATUS_LABELS[s]}</option>
            ))}
          </select>
        </Field>

        <Field label="Тип аукциона">
          <select
            value={value.auc_type ?? ''}
            onChange={(e) => onChange({ auc_type: (e.target.value || undefined) as AuctionSearch['auc_type'] })}
          >
            <option value="">Любой</option>
            {AUC_TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>{AUC_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </Field>

        <Field label="Город погрузки">
          <select value={value.load_city ?? ''} onChange={(e) => onChange({ load_city: e.target.value || undefined })}>
            <option value="">Любой</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>

        <Field label="Город выгрузки">
          <select value={value.unload_city ?? ''} onChange={(e) => onChange({ unload_city: e.target.value || undefined })}>
            <option value="">Любой</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>

        <Field label="Погрузка от">
          <input type="date" value={value.load_date_from ?? ''} onChange={(e) => onChange({ load_date_from: e.target.value || undefined })} />
        </Field>
        <Field label="Погрузка до">
          <input type="date" value={value.load_date_to ?? ''} onChange={(e) => onChange({ load_date_to: e.target.value || undefined })} />
        </Field>

        <Field label="Цена от">
          <input type="number" value={value.price_from ?? ''} onChange={(e) => onChange({ price_from: e.target.value ? Number(e.target.value) : undefined })} />
        </Field>
        <Field label="Цена до">
          <input type="number" value={value.price_to ?? ''} onChange={(e) => onChange({ price_to: e.target.value ? Number(e.target.value) : undefined })} />
        </Field>

        <Field label="Доступен">
          <select value={value.is_available ?? ''} onChange={(e) => onChange({ is_available: (e.target.value || undefined) as 'yes' | 'no' | undefined })}>
            <option value="">Не важно</option>
            <option value="yes">Да</option>
            <option value="no">Нет</option>
          </select>
        </Field>

        <Field label="Я участник">
          <select value={value.is_bidder ?? ''} onChange={(e) => onChange({ is_bidder: (e.target.value || undefined) as 'yes' | 'no' | undefined })}>
            <option value="">Не важно</option>
            <option value="yes">Да</option>
            <option value="no">Нет</option>
          </select>
        </Field>
      </div>

      <Field label="Статусы (мультивыбор)">
        <div className="row-actions" style={{ marginTop: 4 }}>
          {STATUS_OPTIONS.map((s) => (
            <label key={s} className="field checkbox">
              <input
                type="checkbox"
                checked={(value.statuses ?? []).includes(s)}
                onChange={(e) => toggleStatus(s, e.target.checked)}
              />
              <span>{AUCTION_STATUS_LABELS[s]}</span>
            </label>
          ))}
        </div>
      </Field>

      <div className="filters__actions">
        <Button variant="secondary" onClick={onReset}>Сбросить</Button>
      </div>
    </div>
  );
}
