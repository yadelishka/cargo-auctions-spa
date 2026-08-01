import { describe, expect, it } from 'vitest';
import { createBetSchema } from './bet-schema';

const ok = (schema: ReturnType<typeof createBetSchema>, price: number) =>
  schema.safeParse({ price }).success;

describe('createBetSchema', () => {
  it('rejects non-positive prices', () => {
    const s = createBetSchema({ aucType: 'Request', min: null, max: null, step: null, current: null });
    expect(ok(s, 0)).toBe(false);
    expect(ok(s, -5)).toBe(false);
    expect(ok(s, 10)).toBe(true);
  });

  it('enforces min and max bounds', () => {
    const s = createBetSchema({ aucType: 'Request', min: 100, max: 200, step: null, current: null });
    expect(ok(s, 90)).toBe(false);
    expect(ok(s, 210)).toBe(false);
    expect(ok(s, 150)).toBe(true);
  });

  it('Down: bid must not exceed current and respects step', () => {
    const s = createBetSchema({ aucType: 'Down', current: 120000, min: 90000, max: 120000, step: 2000 });
    expect(ok(s, 122000)).toBe(false); // above current
    expect(ok(s, 119000)).toBe(false); // not a step multiple (delta 1000)
    expect(ok(s, 118000)).toBe(true); // delta 2000 == step
  });

  it('Up: bid must not be below current and respects step', () => {
    const s = createBetSchema({ aucType: 'Up', current: 80000, min: 80000, max: 140000, step: 2500 });
    expect(ok(s, 79000)).toBe(false);
    expect(ok(s, 81000)).toBe(false); // delta 1000
    expect(ok(s, 82500)).toBe(true); // delta 2500
  });

  it('FixPrice: bid must equal current', () => {
    const s = createBetSchema({ aucType: 'FixPrice', current: 96000, min: 96000, max: 96000, step: 0 });
    expect(ok(s, 95000)).toBe(false);
    expect(ok(s, 96000)).toBe(true);
  });
});
