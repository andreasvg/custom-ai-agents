import { Agent } from '@mastra/core/agent';
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { chatModel } from './model.ts';

// An agent-level approval: the model may ask for this tool, but
// execute does not run until a person approves the call.
export const issueRefund = createTool({
  id: 'issueRefund',
  description: 'Refund part of a deposit to the customer.',
  inputSchema: z.object({
    bookingRef: z.string(),
    amountGbp: z.number().positive(),
  }),
  requireApproval: true,
  execute: async ({ bookingRef, amountGbp }) => {
    console.log(`REFUNDING £${amountGbp} on ${bookingRef}`);
    return { refunded: true };
  },
});

export const refundAgent = new Agent({
  id: 'refund-agent',
  name: 'Refund agent',
  instructions: 'Use issueRefund when asked to refund. Be brief.',
  model: chatModel,
  tools: { issueRefund },
});
