import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import type { AuctionDetail } from '@/shared/api/types';
import { ValidationApiError } from '@/shared/api/http';
import { formatPrice } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button.component';
import { Field } from '@/shared/ui/Field.component';
import { createBetSchema, type BetFormValues } from '../model/bet-schema';
import { usePlaceBet } from '../model/use-place-bet';

interface Props {
  detail: AuctionDetail;
  onClose: () => void;
  onSuccess?: () => void;
}

export function BetForm({ detail, onClose, onSuccess }: Props) {
  const t = detail.trading;
  const schema = createBetSchema({
    aucType: detail.auc_type,
    current: t.current_price,
    min: t.min_price,
    max: t.max_price,
    step: t.bid_step,
  });

  const {
    register, handleSubmit, setError, formState: { errors, isSubmitting },
  } = useForm<BetFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { price: t.available_price ?? t.current_price ?? 0 },
  });

  const mutation = usePlaceBet(detail.uuid);
  const disabled = !t.can_set_bet;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync({ price: values.price });
      onSuccess?.();
      onClose();
    } catch (e) {
      if (e instanceof ValidationApiError) {
        const fields = e.fieldErrors();
        // Map server 422 to the form field.
        setError('price', { message: fields.price ?? 'Ошибка валидации' });
        return;
      }
      toast.error(e instanceof Error && e.message ? e.message : 'Не удалось поставить ставку');
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <h3>Сделать ставку · {detail.cargo_num}</h3>
      <p className="modal__hint">
        Доступная цена: <b>{formatPrice(t.available_price, detail.currency)}</b>
        {t.bid_step != null ? <> · шаг: <b>{formatPrice(t.bid_step, detail.currency)}</b></> : null}
      </p>

      {disabled ? (
        <p className="field__error">Ставки для этого аукциона сейчас недоступны (can_set_bet = false).</p>
      ) : null}

      <Field label="Ваша цена" error={errors.price?.message}>
        <input
          type="number"
          step="any"
          inputMode="numeric"
          disabled={disabled}
          {...register('price', { valueAsNumber: true })}
        />
      </Field>

      <div className="modal__actions">
        <Button type="button" variant="ghost" onClick={onClose}>Отмена</Button>
        <Button type="submit" disabled={disabled || isSubmitting}>
          {isSubmitting ? 'Отправка…' : 'Поставить'}
        </Button>
      </div>
    </form>
  );
}
