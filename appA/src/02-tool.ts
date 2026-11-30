import { generateText, isStepCount, tool } from 'ai';
import { z } from 'zod';
import { config } from './config.ts';
import { chatModel } from './model.ts';

const bookings: Record<string, { status: string; depot: string }> = {
  'PPH-20931': { status: 'confirmed', depot: 'York' },
};

const lookupBooking = tool({
  description: 'Look up a Pickle & Pulley booking by its reference.',
  inputSchema: z.object({ reference: z.string() }),
  execute: async ({ reference }) =>
    bookings[reference] ?? { error: 'not_found' },
});

const result = await generateText({
  model: chatModel,
  tools: { lookupBooking },
  stopWhen: isStepCount(3),
  timeout: config.requestTimeoutMs,
  prompt: 'Is booking PPH-20931 confirmed, and at which depot?',
});

for (const step of result.steps) {
  for (const call of step.toolCalls) {
    console.log('tool call:', call.toolName, JSON.stringify(call.input));
  }
}
console.log('answer:', result.text || '(empty)');
