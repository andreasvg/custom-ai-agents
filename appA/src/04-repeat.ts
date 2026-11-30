import { readFile } from 'node:fs/promises';
import { generateText, isStepCount, Output, tool } from 'ai';
import { z } from 'zod';
import { config } from './config.ts';
import { chatModel } from './model.ts';

const runs = Number(process.argv[2] ?? 5);
const enquiry = await readFile('data/enquiries/scissor-lift.txt', 'utf8');

const lookupBooking = tool({
  description: 'Look up a Pickle & Pulley booking by its reference.',
  inputSchema: z.object({ reference: z.string() }),
  execute: async () => ({ status: 'confirmed', depot: 'York' }),
});

let toolOk = 0;
let schemaOk = 0;
const weeks: number[] = [];
for (let i = 0; i < runs; i++) {
  const t = await generateText({
    model: chatModel,
    tools: { lookupBooking },
    stopWhen: isStepCount(3),
    timeout: config.requestTimeoutMs,
    prompt: 'Is booking PPH-20931 confirmed, and at which depot?',
  });
  const refs = t.steps.flatMap((s) => s.toolCalls);
  const asked = (c: { input: unknown }) =>
    (c.input as { reference?: string }).reference;
  if (refs.some((c) => asked(c) === 'PPH-20931')) toolOk++;

  try {
    const r = await generateText({
      model: chatModel,
      prompt: enquiry,
      timeout: config.requestTimeoutMs,
      output: Output.object({
        schema: z.object({
          equipment: z.string(),
          depot: z.enum(['Leeds', 'York', 'Harrogate', 'Sheffield']),
          weeks: z.number(),
        }),
      }),
    });
    schemaOk++;
    weeks.push(r.output.weeks);
  } catch {
    // counted as a failure
  }
}
console.log(`${config.provider}/${config.chatModel}, ${runs} runs`);
console.log(`correct tool call: ${toolOk}/${runs}`);
console.log(`valid structured output: ${schemaOk}/${runs}`);
console.log(`weeks values: ${weeks.join(' ')}`);
