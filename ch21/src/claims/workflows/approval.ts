import { createStep } from '@mastra/core/workflows';
import { z } from 'zod';
import { AUTO_APPROVE_LIMIT_GBP } from '../rules.ts';
import { draftedSchema } from './explain.ts';
import type { Drafted } from './explain.ts';

export const decisionSchema = z.object({
  approved: z.boolean(),
  decidedBy: z.string(),
});

// Branch conditions. Every branch whose condition is true runs, so
// the two must not overlap.
type Cond = { inputData: Drafted };
export const needsPerson = async ({ inputData }: Cond) =>
  inputData.reasons.length > 0;
export const ruleDecides = async ({ inputData }: Cond) =>
  inputData.reasons.length === 0;

// The rule path: nothing to wait for.
export const autoApprove = createStep({
  id: 'auto-approve',
  inputSchema: draftedSchema,
  outputSchema: decisionSchema,
  execute: async () => ({
    approved: true,
    decidedBy: `rule: up to £${AUTO_APPROVE_LIMIT_GBP}, no flags`,
  }),
});

// What the manager sees, and what the manager sends back.
export const managerApproval = createStep({
  id: 'manager-approval',
  inputSchema: draftedSchema,
  outputSchema: decisionSchema,
  suspendSchema: z.object({
    bookingRef: z.string(),
    chargeGbp: z.number(),
    refundGbp: z.number(),
    extraGbp: z.number(),
    reasons: z.array(z.string()),
    explanation: z.string(),
  }),
  resumeSchema: z.object({
    approved: z.boolean(),
    approver: z.string(),
  }),
  execute: async ({ inputData: d, resumeData, suspend }) => {
    if (!resumeData) {
      return suspend({
        bookingRef: d.claim.bookingRef,
        chargeGbp: d.chargeGbp,
        refundGbp: d.refundGbp,
        extraGbp: d.extraGbp,
        reasons: d.reasons,
        explanation: d.explanation,
      });
    }
    return {
      approved: resumeData.approved,
      decidedBy: resumeData.approver,
    };
  },
});
