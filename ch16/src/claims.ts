import { z } from 'zod';

// The shapes Chapter 9 extracted, after a person has reviewed them:
// plain values, with the review flags kept alongside.
export const claimSchema = z.object({
  reportNumber: z.string(),
  bookingRef: z.string().regex(/^PPH-\d{5}$/),
  dateReturned: z.string().describe('ISO date, YYYY-MM-DD'),
  assetTag: z.string(),
  damageTypes: z.array(
    z.enum(['tear', 'missing-parts', 'bent-or-broken', 'stains']),
  ),
  estimatedRepairGbp: z.number().nonnegative(),
  reviewFlags: z.array(z.string()),
});

export type Claim = z.infer<typeof claimSchema>;

// Chapter 9's damage report: the struck-out £90 and the written £120
// left a review flag, so this claim always goes to a person.
export const bentLift: Claim = {
  reportNumber: 'DR-4417',
  bookingRef: 'PPH-20931',
  dateReturned: '2026-06-15',
  assetTag: 'SL-0412',
  damageTypes: ['tear', 'bent-or-broken'],
  estimatedRepairGbp: 120,
  reviewFlags: ['ambiguous: several amounts quoted'],
};

// A small, clean claim that a rule can settle alone.
export const missingPad: Claim = {
  reportNumber: 'DR-4502',
  bookingRef: 'PPH-20877',
  dateReturned: '2026-11-27',
  assetTag: 'ST-0088',
  damageTypes: ['missing-parts'],
  estimatedRepairGbp: 45,
  reviewFlags: [],
};

export const claims = { bentLift, missingPad };
