import { z } from 'zod';
import type { AucType } from '@/shared/api/types';

export interface BetSchemaParams {
  aucType: AucType;
  current?: number | null;
  min?: number | null;
  max?: number | null;
  step?: number | null;
}

function isStepMultiple(delta: number, step: number): boolean {
  if (!step) return true;
  const r = Math.abs(delta) % step;
  return r < 1e-6 || Math.abs(r - step) < 1e-6;
}

/**
 * Builds a Zod schema for the bet form that mirrors the server contract:
 * price > 0, within [min, max], respecting step and auction-type direction.
 * Pure and unit-tested.
 */
export function createBetSchema(params: BetSchemaParams) {
  const { aucType, current, min, max, step } = params;

  return z.object({
    price: z
      .number({ invalid_type_error: 'Введите число', required_error: 'Цена обязательна' })
      .refine((v) => v > 0, { message: 'Цена должна быть больше 0' })
      .superRefine((v, ctx) => {
        if (v <= 0) return;
        if (min != null && v < min) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Минимальная цена: ${min}` });
        }
        if (max != null && v > max) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Максимальная цена: ${max}` });
        }
        const s = step ?? 0;
        if (aucType === 'FixPrice') {
          if (current != null && v !== current) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Фикс-цена: ставка должна равняться ${current}` });
          }
          return;
        }
        if (aucType === 'Down' && current != null) {
          if (v > current) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Ставка не выше текущей цены ${current}` });
          else if (!isStepMultiple(current - v, s)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Шаг ставки: ${s}` });
        }
        if (aucType === 'Up' && current != null) {
          if (v < current) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Ставка не ниже текущей цены ${current}` });
          else if (!isStepMultiple(v - current, s)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Шаг ставки: ${s}` });
        }
        if (aucType === 'Request' && min != null) {
          if (!isStepMultiple(v - min, s)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Шаг ставки: ${s}` });
        }
      }),
  });
}

export type BetFormValues = z.infer<ReturnType<typeof createBetSchema>>;
