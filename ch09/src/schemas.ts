import { z } from 'zod';

// One extracted value, with the model's own account of where it came
// from. A null value means "not on the document": the abstain path.
function field<T extends z.ZodType>(value: T) {
  return z.object({
    value: value.nullable(),
    confidence: z.number().min(0).max(1),
    evidence: z.string().describe('Text copied from the document'),
  });
}

const money = z.number().describe('Amount in pounds, e.g. 919.20');

export const invoiceSchema = z.object({
  invoiceNumber: field(z.string()),
  bookingRef: field(z.string()),
  customer: field(z.string()),
  invoiceDate: field(z.string().describe('ISO date, YYYY-MM-DD')),
  lines: z.array(
    z.object({
      description: z.string(),
      quantity: z.number(),
      unitPrice: money,
      amount: money,
    }),
  ),
  subtotal: field(money),
  vat: field(money),
  total: field(money),
});

export type Invoice = z.infer<typeof invoiceSchema>;

export const damageReportSchema = z.object({
  reportNumber: field(z.string()),
  bookingRef: field(z.string()),
  depot: field(z.string()),
  dateReturned: field(z.string().describe('ISO date, YYYY-MM-DD')),
  assetTag: field(z.string()),
  damageTypes: field(
    z.array(
      z.enum(['tear', 'missing-parts', 'bent-or-broken', 'stains']),
    ),
  ),
  estimatedRepair: field(money),
});

export type DamageReport = z.infer<typeof damageReportSchema>;
