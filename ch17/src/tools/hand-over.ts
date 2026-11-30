import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

/** The "I am done, and the answer is: a person" signal. */
export const handOver = () =>
  createTool({
    id: 'handOver',
    description:
      'Pass the enquiry to a person on the operations desk. Use it ' +
      'when the other tools cannot answer what the customer asked. ' +
      'Ends the conversation with the customer for now.',
    inputSchema: z.object({
      reason: z.string().describe('One sentence for the person.'),
    }),
    execute: async () => ({ handedOver: true }),
  });
