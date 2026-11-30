import { readFile } from 'node:fs/promises';
import { generateText, Output } from 'ai';
import { z } from 'zod';
import { chatModel } from './model.ts';

const enquiry = await readFile(
  'data/enquiries/scissor-lift.txt',
  'utf8',
);

const result = await generateText({
  model: chatModel,
  instructions: 'Extract details from a hire enquiry.',
  prompt: enquiry,
  output: Output.object({
    schema: z.object({
      equipment: z.string(),
      depot: z.enum(['Leeds', 'York', 'Harrogate', 'Sheffield']),
      weeks: z.number(),
    }),
  }),
});

console.log(result.output);
console.log('finish reason:', result.finishReason);
