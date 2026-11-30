import { readFile } from 'node:fs/promises';
import { generateText, Output } from 'ai';
import { z } from 'zod';
import { categories } from './schema.ts';
import { chatModel } from './model.ts';

const enquiry = await readFile(
  'data/enquiries/generator-booking.txt',
  'utf8',
);

// One label from a closed set.
const label = await generateText({
  model: chatModel,
  instructions: 'Classify the customer enquiry.',
  prompt: enquiry,
  output: Output.choice({ options: [...categories] }),
});
console.log(label.output);

// Zero or more items of the same shape.
const items = await generateText({
  model: chatModel,
  instructions: 'List each item of equipment the customer asks for.',
  prompt: enquiry,
  output: Output.array({
    element: z.object({
      item: z.string(),
      quantity: z.number().int(),
    }),
  }),
});
console.log(items.output);
