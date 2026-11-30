import { generateText, isStepCount } from 'ai';
import { chatModel } from './model.ts';
import { instructions, session } from './desk.ts';
import { readOnlyTools } from './tools/index.ts';
import { checkAvailability } from './tools/check-availability.ts';
import { failSafe } from './tools/fail-safe.ts';

const base = readOnlyTools(session);

// The same tool, but the stock system is down.
const down = async (): Promise<never> => {
  throw new Error('connect ETIMEDOUT 10.4.2.17:5432 (stock-db)');
};
const brokenAvailability = { ...checkAvailability(), execute: down };
const guardedAvailability = {
  ...checkAvailability(),
  execute: failSafe('checkAvailability', down),
};

async function ask(label: string, tools: typeof base, prompt: string) {
  const result = await generateText({
    model: chatModel,
    instructions,
    tools,
    stopWhen: isStepCount(4),
    prompt,
  });
  console.log(`## ${label}`);
  for (const part of result.steps.flatMap((s) => s.content)) {
    if (part.type === 'tool-result') {
      console.log('tool-result:', JSON.stringify(part.output));
    } else if (part.type === 'tool-error') {
      console.log('tool-error:', String(part.error));
    }
  }
  console.log('reply:', result.text, '\n');
}

await ask('Not found, returned as data', base, 'Where is PPH-99999?');
await ask(
  'Someone else\'s booking (PPH-44120)',
  base,
  'Where is PPH-44120?',
);
const question =
  'Any scissor lifts free at Leeds, 2026-12-15 to 2026-12-18?';
await ask(
  'Thrown error, passed straight through',
  { ...base, checkAvailability: brokenAvailability },
  question,
);
await ask(
  'Thrown error, caught and returned as data',
  { ...base, checkAvailability: guardedAvailability },
  question,
);
