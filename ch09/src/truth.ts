import type { Invoice } from './schemas.ts';

// What is printed on each sample invoice, as flat key/value pairs.
const lines = { line1: 435, line2: 176, line3: 95, line4: 60 };
const clean = {
  invoiceNumber: 'INV-77810',
  bookingRef: 'PPH-20931',
  subtotal: 766,
  vat: 153.2,
  total: 919.2,
  ...lines,
};

export const truth: Record<string, Record<string, unknown>> = {
  'invoice-INV-77810.pdf': clean,
  'invoice-INV-77810-scan.pdf': clean,
  'invoice-INV-77810-fax.pdf': clean,
  'invoice-INV-77811-flawed.pdf': {
    ...clean,
    invoiceNumber: 'INV-77811',
    subtotal: 776,
    vat: 155.2,
    total: 931.2,
  },
};

export function flatten(inv: Invoice): Record<string, unknown> {
  return {
    invoiceNumber: inv.invoiceNumber.value,
    bookingRef: inv.bookingRef.value,
    subtotal: inv.subtotal.value,
    vat: inv.vat.value,
    total: inv.total.value,
    line1: inv.lines[0]?.amount,
    line2: inv.lines[1]?.amount,
    line3: inv.lines[2]?.amount,
    line4: inv.lines[3]?.amount,
  };
}

export function score(inv: Invoice, expected: Record<string, unknown>) {
  const got = flatten(inv);
  const keys = Object.keys(expected);
  return keys.filter((k) => got[k] === expected[k]).length / keys.length;
}
