import type { TriageResult } from '../ai/schema.ts';
import type { Claim } from '../claims/claims.ts';

// Deterministic routing: the model chose a category, code chooses
// what happens next.
export function routeFor(result: TriageResult): string {
  if (result.status === 'needs_person') return 'manual-review';
  switch (result.classification.category) {
    case 'damage_dispute':
      return 'damage-claim';
    case 'complaint':
      return 'complaints';
    default:
      return 'bookings';
  }
}

// An email carries no verified figures, so the claim always goes to a
// person: the review flag says so, and the workflow honours it.
export function claimFromEmail(
  messageId: string,
  body: string,
  result: TriageResult,
): Claim | undefined {
  if (result.status !== 'classified') return undefined;
  const bookingRef = result.classification.entities.bookingRefs[0];
  const amount = /£\s?(\d+(?:\.\d{2})?)/.exec(body)?.[1];
  if (!bookingRef || !amount) return undefined;
  return {
    reportNumber: `EMAIL-${messageId}`,
    bookingRef,
    dateReturned: new Date().toISOString().slice(0, 10),
    assetTag: 'unknown',
    damageTypes: [],
    estimatedRepairGbp: Number(amount),
    reviewFlags: ['raised from an email; figures not verified'],
  };
}
