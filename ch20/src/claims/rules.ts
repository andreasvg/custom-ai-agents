import type { Claim } from './claims.ts';
import type { Hire } from './hires.ts';

// Business rules, in plain functions the workflow only calls.
// The waiver terms come from the damage-waiver policy (Chapter 10).
export const AUTO_APPROVE_LIMIT_GBP = 50;
export const WAIVER_EXCESS_GBP = 100;

/** Problems that stop a claim being settled by rule alone. */
export function bookingProblems(claim: Claim, hire?: Hire): string[] {
  if (!hire) return [`no booking ${claim.bookingRef}`];
  const problems: string[] = [];
  if (hire.status !== 'returned') {
    problems.push(`booking is ${hire.status}, not returned`);
  } else if (hire.returnedOn !== claim.dateReturned) {
    problems.push('return date differs from the damage report');
  }
  return problems;
}

/** With the waiver the customer pays at most the first £100. */
export function chargeFor(claim: Claim, waiver: boolean): number {
  const estimate = claim.estimatedRepairGbp;
  return waiver ? Math.min(estimate, WAIVER_EXCESS_GBP) : estimate;
}

/** The charge comes out of the deposit first, then the card. */
export function settlement(chargeGbp: number, depositGbp: number) {
  const fromDeposit = Math.min(chargeGbp, depositGbp);
  return {
    refundGbp: depositGbp - fromDeposit,
    extraGbp: chargeGbp - fromDeposit,
  };
}

/** Why a person must decide; an empty list means a rule may. */
export function reasonsForReview(
  claim: Claim,
  chargeGbp: number,
  problems: string[],
): string[] {
  const reasons = [...problems, ...claim.reviewFlags];
  if (chargeGbp > AUTO_APPROVE_LIMIT_GBP) {
    reasons.push(
      `charge £${chargeGbp} is over the £${AUTO_APPROVE_LIMIT_GBP} limit`,
    );
  }
  return reasons;
}
