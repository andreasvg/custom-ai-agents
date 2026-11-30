import { generateText, isStepCount, tool } from 'ai';
import { z } from 'zod';
import { tokenBudget } from './budget.ts';
import { diagnoseLoop, loopDetected } from './detect.ts';
import { scriptedModel, type Plan } from './mock.ts';
import { instructions, session } from './desk.ts';
import { readOnlyTools } from './tools/index.ts';

// Stock system that answers every question with the same apology.
const down = tool({
  description: 'Check stock at a depot.',
  inputSchema: z.object({ day: z.string() }),
  execute: async () => ({ error: 'temporarily_unavailable' }),
});
const tools = { ...readOnlyTools(session), checkStock: down };

const lookup = {
  tool: 'lookupBooking',
  input: { reference: 'PPH-20931' },
};
const avail = (day: number) => ({
  tool: 'checkAvailability',
  input: {
    depot: 'Leeds',
    equipment: 'scissor-lift',
    from: `2026-12-${10 + day}`,
    to: `2026-12-${10 + day}`,
  },
});

const scenarios: Record<string, (n: number) => Plan> = {
  'same call again and again': () => lookup,
  'new arguments, same error': (n) => ({
    tool: 'checkStock',
    input: { day: `2026-12-${10 + n}` },
  }),
  'A, B, A, B': (n) => (n % 2 === 0 ? lookup : avail(1)),
  'new day each time': (n) => avail(n + 1),
};

for (const [name, plan] of Object.entries(scenarios)) {
  for (const guarded of [false, true]) {
    const result = await generateText({
      model: scriptedModel(plan, 1_000),
      instructions,
      tools,
      stopWhen: guarded
        ? [isStepCount(20), loopDetected, tokenBudget(8_000)]
        : [isStepCount(20)],
      prompt: 'Is PPH-20931 confirmed?',
    });
    const used = result.steps.length;
    const why =
      used === 20
        ? 'step cap'
        : (diagnoseLoop(result.steps)?.split(/ \{|:/)[0] ??
          'token budget');
    console.log(
      name.padEnd(26),
      guarded ? 'guarded  ' : 'cap only ',
      `steps ${String(used).padStart(2)}`,
      `tokens ${result.usage.totalTokens}`.padEnd(13),
      why,
    );
  }
}
