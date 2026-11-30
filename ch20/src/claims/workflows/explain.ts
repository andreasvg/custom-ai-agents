import { createStep } from '@mastra/core/workflows';
import { z } from 'zod';
import { assessmentSchema } from './checks.ts';

export const draftedSchema = assessmentSchema.extend({
  explanation: z.string(),
});
export type Drafted = z.infer<typeof draftedSchema>;

// The model writes words; every figure in the prompt came from code.
export const draftExplanation = createStep({
  id: 'draft-explanation',
  inputSchema: assessmentSchema,
  outputSchema: draftedSchema,
  retries: 2,
  execute: async ({ inputData: a, mastra }) => {
    const agent = mastra.getAgent('explainer');
    const result = await agent.generate(
      `Booking ${a.claim.bookingRef}, equipment ${a.claim.assetTag}.
Damage: ${a.claim.damageTypes.join(', ')}.
Repair estimate: £${a.claim.estimatedRepairGbp}.
Damage waiver: ${a.waiver ? 'yes, customer pays at most £100' : 'no'}.
Proposed charge: £${a.chargeGbp}. Deposit held: £${a.depositGbp}.
Proposed deposit refund: £${a.refundGbp}.
Further amount to collect: £${a.extraGbp}.`,
    );
    return { ...a, explanation: result.text };
  },
});
