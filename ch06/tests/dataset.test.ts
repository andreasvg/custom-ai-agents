import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadDataset } from '../evals/dataset.ts';
import { categories } from '../src/schema.ts';
import { sampleDirectory } from '../src/rules.ts';

const { cases } = loadDataset();
const refs = (text: string) => ({
  bookings: text.match(/PPH-\d{5}/g) ?? [],
  invoices: text.match(/INV-\d{5}/g) ?? [],
});

describe('the golden dataset is well formed', () => {
  it('has a label for every file and a file for every label', () => {
    const files = readdirSync('data/golden')
      .filter((f) => f.endsWith('.txt'))
      .map((f) => f.slice(0, -4));
    expect(cases.map((c) => c.id).sort()).toEqual(files.sort());
  });

  it('uses only known categories and urgencies', () => {
    for (const c of cases) {
      expect(categories).toContain(c.category);
      expect(['low', 'normal', 'high']).toContain(c.urgency);
    }
  });

  it('keeps a held-out split of at least a quarter', () => {
    const held = cases.filter((c) => c.split === 'heldout').length;
    expect(held / cases.length).toBeGreaterThanOrEqual(0.25);
  });

  it('labels "other" as abstain, because nothing can route it', () => {
    for (const c of cases.filter((c) => c.category === 'other')) {
      expect(c.abstain, c.id).toBe(true);
    }
  });

  // Labels and business rules must agree: a case is labelled abstain
  // without being "other" only because a reference fails the rules.
  it('ties rule-based abstain labels to real directory misses', () => {
    for (const c of cases.filter((c) => c.tags.includes('rule'))) {
      const { bookings, invoices } = refs(c.text);
      const missing =
        bookings.some((r) => !sampleDirectory.hasBooking(r)) ||
        invoices.some((r) => !sampleDirectory.hasInvoice(r)) ||
        /PPH-\d{1,4}\b/.test(c.text);
      expect(missing, c.id).toBe(true);
      expect(c.abstain, c.id).toBe(true);
    }
  });

  it('only labels non-abstain cases whose references exist', () => {
    const plain = cases.filter(
      (c) => !c.abstain && !c.tags.includes('adversarial'),
    );
    for (const c of plain) {
      const { bookings, invoices } = refs(c.text);
      for (const r of bookings) expect(sampleDirectory.hasBooking(r), c.id).toBe(true);
      for (const r of invoices) expect(sampleDirectory.hasInvoice(r), c.id).toBe(true);
    }
  });

  it('has enough of each category to say anything about it', () => {
    for (const cat of categories) {
      const n = cases.filter((c) => c.category === cat).length;
      expect(n, cat).toBeGreaterThanOrEqual(3);
    }
  });
});
