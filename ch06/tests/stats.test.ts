import { describe, expect, it } from 'vitest';
import { auroc, wilson } from '../evals/stats.ts';

describe('wilson', () => {
  it('matches a hand-checked value', () => {
    const { low, high } = wilson(50, 100);
    expect(low).toBeCloseTo(0.404, 3);
    expect(high).toBeCloseTo(0.596, 3);
  });
  it('stays inside 0..1 and is wide for small n', () => {
    const { low, high } = wilson(10, 10);
    expect(high).toBe(1);
    expect(low).toBeCloseTo(0.722, 3);
  });
  it('knows nothing from no data', () => {
    expect(wilson(0, 0)).toEqual({ low: 0, high: 1 });
  });
});

describe('auroc', () => {
  it('is 1 for a perfect separator and 0.5 for a constant', () => {
    expect(auroc([0.9, 0.8, 0.2], [true, true, false])).toBe(1);
    expect(auroc([0.9, 0.9, 0.9], [true, true, false])).toBe(0.5);
  });
  it('is undefined with one class only', () => {
    expect(auroc([0.9], [true])).toBeNull();
  });
});
