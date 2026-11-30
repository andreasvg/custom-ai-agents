import { describe, expect, it } from 'vitest';
import { cacheKey } from '../evals/cache.ts';

describe('cacheKey', () => {
  const base = ['gpt-x', 'rules', 'enquiry text', 0] as const;
  const key = cacheKey(...base);

  it('is stable for identical inputs', () => {
    expect(cacheKey(...base)).toBe(key);
  });

  it.each([
    ['model', cacheKey('gpt-y', 'rules', 'enquiry text', 0)],
    ['instructions', cacheKey('gpt-x', 'rules 2', 'enquiry text', 0)],
    ['enquiry', cacheKey('gpt-x', 'rules', 'other text', 0)],
    ['run number', cacheKey('gpt-x', 'rules', 'enquiry text', 1)],
  ])('changes when the %s changes', (_what, other) => {
    expect(other).not.toBe(key);
  });
});
