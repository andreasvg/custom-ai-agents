import { describe, expect, it } from 'vitest';
import { quotedSpans, quotesAreReal } from '../evals/heuristics.ts';

const enquiry = 'The generator\narrived at 1.15 pm instead of 10 am.';

describe('quotesAreReal', () => {
  it('accepts a quote that spans a line break', () => {
    const r = 'It says "generator arrived at 1.15 pm", so a complaint.';
    expect(quotesAreReal(r, enquiry)).toBe(true);
  });
  it('rejects a quote the customer never wrote', () => {
    const r = 'It says "the generator was broken", so a complaint.';
    expect(quotesAreReal(r, enquiry)).toBe(false);
  });
  it('checks each side of an ellipsis separately', () => {
    expect(quotesAreReal('"generator ... 10 am"', enquiry)).toBe(true);
    expect(quotesAreReal('"generator ... 11 am"', enquiry)).toBe(false);
  });
  it('passes a rationale with no quotes, and says so', () => {
    expect(quotedSpans('A plain paraphrase.')).toEqual([]);
    expect(quotesAreReal('A plain paraphrase.', enquiry)).toBe(true);
  });
});
