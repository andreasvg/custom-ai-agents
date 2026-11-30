import { generateText, isStepCount, tool } from 'ai';
import { z } from 'zod';
import { chatModel } from './model.ts';
import { stubUsedResults } from './prune.ts';

// Forty bookings: a result that is useful once, then dead weight.
const depots = ['Leeds', 'York', 'Harrogate', 'Sheffield'] as const;
const rows = Array.from({ length: 40 }, (_, i) => ({
  reference: `PPH-${20900 + i * 7}`,
  depot: depots[i % 4],
  equipment: i % 3 === 0 ? 'marquee' : 'scissor-lift',
  from: `2026-${String(1 + (i % 12)).padStart(2, '0')}-` +
    String(1 + (i % 28)).padStart(2, '0'),
  status: 'confirmed',
}));

const tools = {
  listBookings: tool({
    description: 'List every booking on the customer\'s account.',
    inputSchema: z.object({}),
    execute: async () => rows,
  }),
  checkAvailability: tool({
    description: 'Free units of one equipment type at one depot.',
    inputSchema: z.object({
      depot: z.enum(depots),
      equipment: z.enum(['marquee', 'scissor-lift']),
    }),
    execute: async ({ depot }) => ({ depot, freeUnits: 2 }),
  }),
};

const task = 'What is my latest-starting booking at York, and is ' +
  'one more unit of that equipment free there?';

for (const prune of [false, true]) {
  const perStep: number[] = [];
  const { text } = await generateText({
    model: chatModel,
    instructions: 'You are the desk assistant. Be brief.',
    prompt: task,
    tools,
    stopWhen: isStepCount(8),
    prepareStep: prune
      ? ({ messages }) => ({
          messages: stubUsedResults(messages, new Set(['listBookings'])),
        })
      : undefined,
    onStepEnd: (s) => {
      perStep.push(s.usage.inputTokens ?? 0);
    },
  });
  console.log(prune ? 'pruned ' : 'kept   ', 'input tokens per step:',
    perStep.join(', '), `(total ${perStep.reduce((a, b) => a + b, 0)})`);
  console.log(' ', text.replace(/\n/g, ' ').slice(0, 160));
}
