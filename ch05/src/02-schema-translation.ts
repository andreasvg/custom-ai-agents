import { APICallError, asSchema, generateText, Output } from 'ai';
import { z } from 'zod';
import { chatModel } from './model.ts';

// What the provider is sent is JSON Schema, derived from the Zod schema.
const schema = z.object({
  ref: z.string().describe('Booking reference, e.g. PPH-20931'),
  category: z.enum(['booking', 'change']),
  note: z.string().nullable(),
  checked: z.string().refine((s) => s.startsWith('XYZ-')),
});
console.log(JSON.stringify(await asSchema(schema).jsonSchema, null, 1));

// Zod's .optional() is valid Zod but not valid for OpenAI strict mode.
const optional = z.object({
  ref: z.string(),
  note: z.string().optional(),
});
try {
  await generateText({
    model: chatModel,
    prompt: 'Booking PPH-20931 needs a note.',
    output: Output.object({ schema: optional }),
  });
} catch (error) {
  if (APICallError.isInstance(error)) {
    console.log(error.statusCode, error.message);
  } else {
    throw error;
  }
}
