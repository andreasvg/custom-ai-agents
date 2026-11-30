import { createStep } from '@mastra/core/workflows';
import { z } from 'zod';
import { recordCharge } from '../payments.ts';
import { store } from '../store.ts';
import { decisionSchema } from './approval.ts';
import { draftedSchema } from './explain.ts';
import type { Drafted } from './explain.ts';

export const outcomeSchema = z.object({
  outcome: z.enum(['charged', 'already-charged', 'not-charged']),
  chargeGbp: z.number(),
  refundGbp: z.number(),
  decidedBy: z.string(),
  explanation: z.string(),
});

// After the branch, exactly one of these keys is present.
const branchOutput = z.object({
  'auto-approve': decisionSchema.optional(),
  'manager-approval': decisionSchema.optional(),
});

export const settle = createStep({
  id: 'settle',
  inputSchema: branchOutput,
  outputSchema: outcomeSchema,
  execute: async ({ inputData, getStepResultAsync, workflowId }) => {
    const decision =
      inputData['manager-approval'] ?? inputData['auto-approve'];
    if (!decision) throw new Error('No decision reached settle');
    const d = await getStepResultAsync<Drafted>('draft-explanation');
    const base = {
      decidedBy: decision.decidedBy,
      explanation: d.explanation,
    };
    if (!decision.approved) {
      // A refused charge returns the whole deposit.
      return {
        ...base,
        outcome: 'not-charged' as const,
        chargeGbp: 0,
        refundGbp: d.depositGbp,
      };
    }
    // One charge per damage report, however often this step runs.
    const made = await recordCharge(store, {
      key: `${workflowId}:${d.claim.reportNumber}`,
      bookingRef: d.claim.bookingRef,
      chargeGbp: d.chargeGbp,
      refundGbp: d.refundGbp,
    });
    return {
      ...base,
      outcome: made ? ('charged' as const) : ('already-charged' as const),
      chargeGbp: d.chargeGbp,
      refundGbp: d.refundGbp,
    };
  },
});
