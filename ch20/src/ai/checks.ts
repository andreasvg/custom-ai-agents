import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Entities } from './schema.ts';

// Business rules run in code, after the model. The model cannot be
// trusted to know which bookings exist, so the system of record decides.
export interface Directory {
  hasBooking(ref: string): boolean;
  hasInvoice(ref: string): boolean;
}

const bookingPattern = /^PPH-\d{5}$/;
const invoicePattern = /^INV-\d{5}$/;

export function checkEntities(
  enquiry: string,
  entities: Entities,
  directory: Directory,
): string[] {
  const issues: string[] = [];
  const refs = [
    ...entities.bookingRefs.map((ref) => ({
      ref,
      pattern: bookingPattern,
      exists: directory.hasBooking(ref),
    })),
    ...entities.invoiceRefs.map((ref) => ({
      ref,
      pattern: invoicePattern,
      exists: directory.hasInvoice(ref),
    })),
  ];
  for (const { ref, pattern, exists } of refs) {
    if (!enquiry.includes(ref)) {
      issues.push(`${ref} does not appear in the enquiry`);
    } else if (!pattern.test(ref)) {
      issues.push(`${ref} is not a valid reference format`);
    } else if (!exists) {
      issues.push(`${ref} is not in the bookings system`);
    }
  }
  return issues;
}

// A stand-in for the bookings database, loaded from a JSON file.
export function loadDirectory(path: string): Directory {
  const data = JSON.parse(readFileSync(path, 'utf8'));
  return {
    hasBooking: (ref) => Object.hasOwn(data.bookings, ref),
    hasInvoice: (ref) => Object.hasOwn(data.invoices, ref),
  };
}

export const sampleDirectory = loadDirectory(
  fileURLToPath(new URL('../../data/directory.json', import.meta.url)),
);
