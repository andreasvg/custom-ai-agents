import { createStep } from '@mastra/core/workflows';
import { z } from 'zod';
import { claimSchema } from '../claims.ts';
import type { Claim } from '../claims.ts';
import { findHire } from '../hires.ts';
import {
  bookingProblems,
  chargeFor,
  reasonsForReview,
  settlement,
} from '../rules.ts';

// Two independent lookups: they run side by side.
export const checkBooking = createStep({
  id: 'check-booking',
  inputSchema: claimSchema,
  outputSchema: z.object({
    depositGbp: z.number(),
    problems: z.array(z.string()),
  }),
  execute: async ({ inputData }) => {
    const hire = findHire(inputData.bookingRef);
    return {
      depositGbp: hire?.depositGbp ?? 0,
      problems: bookingProblems(inputData, hire),
    };
  },
});

export const checkWaiver = createStep({
  id: 'check-waiver',
  inputSchema: claimSchema,
  outputSchema: z.object({ waiver: z.boolean() }),
  execute: async ({ inputData }) => ({
    waiver: findHire(inputData.bookingRef)?.damageWaiver ?? false,
  }),
});

export const assessmentSchema = z.object({
  claim: claimSchema,
  waiver: z.boolean(),
  chargeGbp: z.number(),
  depositGbp: z.number(),
  refundGbp: z.number(),
  extraGbp: z.number(),
  reasons: z.array(z.string()),
});
export type Assessment = z.infer<typeof assessmentSchema>;

// Parallel output is keyed by step id; this step merges it.
export const assess = createStep({
  id: 'assess',
  inputSchema: z.object({
    'check-booking': z.object({
      depositGbp: z.number(),
      problems: z.array(z.string()),
    }),
    'check-waiver': z.object({ waiver: z.boolean() }),
  }),
  outputSchema: assessmentSchema,
  execute: async ({ inputData, getInitData }) => {
    const claim = getInitData<Claim>();
    const { depositGbp, problems } = inputData['check-booking'];
    const { waiver } = inputData['check-waiver'];
    const chargeGbp = chargeFor(claim, waiver);
    return {
      claim,
      waiver,
      chargeGbp,
      depositGbp,
      ...settlement(chargeGbp, depositGbp),
      reasons: reasonsForReview(claim, chargeGbp, problems),
    };
  },
});
