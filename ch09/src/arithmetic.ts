import type { Invoice } from './schemas.ts';

export type Flag = { check: string; message: string };

const VAT_RATE_PERCENT = 20;

// Money is compared in whole pence, never as floating-point pounds.
const pence = (pounds: number) => Math.round(pounds * 100);

export function arithmeticFlags(inv: Invoice): Flag[] {
  const flags: Flag[] = [];
  for (const l of inv.lines) {
    if (Math.round(l.quantity * pence(l.unitPrice)) !== pence(l.amount)) {
      flags.push({ check: 'line', message: `line: ${l.description}` });
    }
  }
  const { subtotal, vat, total } = inv;
  if (
    subtotal.value === null ||
    vat.value === null ||
    total.value === null
  ) {
    return flags; // the missing-field check reports this
  }
  const lineSum = inv.lines.reduce((sum, l) => sum + pence(l.amount), 0);
  if (lineSum !== pence(subtotal.value)) {
    flags.push({
      check: 'subtotal',
      message: `lines ${lineSum / 100}, subtotal ${subtotal.value}`,
    });
  }
  const expectedVat = Math.round(
    (pence(subtotal.value) * VAT_RATE_PERCENT) / 100,
  );
  if (expectedVat !== pence(vat.value)) {
    flags.push({
      check: 'vat',
      message: `VAT ${vat.value}, expected ${expectedVat / 100}`,
    });
  }
  if (pence(subtotal.value) + pence(vat.value) !== pence(total.value)) {
    flags.push({
      check: 'total',
      message: 'subtotal + VAT is not total',
    });
  }
  return flags;
}
