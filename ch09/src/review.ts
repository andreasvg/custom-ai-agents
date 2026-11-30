import { arithmeticFlags } from './arithmetic.ts';
import type { Flag } from './arithmetic.ts';
import type { DamageReport, Invoice } from './schemas.ts';

export const CONFIDENCE_FLOOR = 0.8;

type Field = { value: unknown; confidence: number; evidence: string };

const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

// Checks that apply to any extracted field.
function fieldFlags(
  fields: Record<string, Field>,
  text?: string,
): Flag[] {
  const flags: Flag[] = [];
  for (const [name, f] of Object.entries(fields)) {
    if (f.value === null) {
      flags.push({ check: 'missing', message: `${name} not found` });
    } else if (f.confidence < CONFIDENCE_FLOOR) {
      flags.push({
        check: 'low-confidence',
        message: `${name} confidence ${f.confidence}`,
      });
    }
    // Only possible when we hold the text the model was shown.
    if (
      text &&
      f.value !== null &&
      !squash(text).includes(squash(f.evidence))
    ) {
      flags.push({
        check: 'evidence',
        message: `${name}: quote not in text`,
      });
    }
  }
  return flags;
}

function patternFlag(name: string, value: string | null, re: RegExp) {
  return re.test(value ?? '')
    ? []
    : [{ check: 'pattern', message: `${name} format` }];
}

export type Context = {
  text?: string; // what the model was shown, if we hold it
  knownBookings?: Set<string>; // stands in for a bookings lookup
};

export function reviewInvoice(inv: Invoice, ctx: Context = {}): Flag[] {
  const { lines: _lines, ...fields } = inv;
  const ref = inv.bookingRef.value;
  const unknown = ref && ctx.knownBookings && !ctx.knownBookings.has(ref);
  return [
    ...fieldFlags(fields, ctx.text),
    ...patternFlag(
      'invoice number',
      inv.invoiceNumber.value,
      /^INV-\d{5}$/,
    ),
    ...patternFlag('booking ref', ref, /^PPH-\d{5}$/),
    ...(unknown
      ? [{ check: 'lookup', message: `no booking ${ref}` }]
      : []),
    ...arithmeticFlags(inv),
  ];
}

export function reviewDamageReport(report: DamageReport): Flag[] {
  // Two amounts in the quoted evidence: a correction or a struck-out
  // figure. Which one counts is a decision for a person.
  const amounts = report.estimatedRepair.evidence.match(/£\s?\d+/g);
  return [
    ...fieldFlags({ ...report }),
    ...patternFlag('booking ref', report.bookingRef.value, /^PPH-\d{5}$/),
    ...patternFlag(
      'report number',
      report.reportNumber.value,
      /^DR-\d{4}$/,
    ),
    ...(amounts && amounts.length > 1
      ? [{ check: 'ambiguous', message: 'several amounts quoted' }]
      : []),
  ];
}
