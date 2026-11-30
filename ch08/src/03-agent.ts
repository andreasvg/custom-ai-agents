import { isStepCount, ToolLoopAgent } from 'ai';
import { instructions, session } from './desk.ts';
import { tokenBudget } from './budget.ts';
import { loopDetected } from './detect.ts';
import { chatModel } from './model.ts';
import { readOnlyTools } from './tools/index.ts';
import { traceStep } from './trace.ts';

const prompt =
  'Is booking PPH-20931 confirmed? And is another scissor lift ' +
  'free at York for the same dates?';

// The loop of runLoop(), with the same guards, as configuration.
const agent = new ToolLoopAgent({
  model: chatModel,
  instructions,
  tools: readOnlyTools(session),
  stopWhen: [isStepCount(8), loopDetected, tokenBudget(20_000)],
  timeout: { totalMs: 60_000, stepMs: 20_000 },
  onStepEnd: traceStep,
});
const result = await agent.generate({ prompt });
console.log('stopped by:', result.stoppedBy);
console.log('total tokens:', result.usage.totalTokens);
console.log(result.text, '\n');

// A cap of two steps, with the second step forced to be an answer.
const CAP = 2;
const capped = new ToolLoopAgent({
  model: chatModel,
  instructions,
  tools: readOnlyTools(session),
  stopWhen: isStepCount(CAP),
  prepareStep: ({ stepNumber }) =>
    stepNumber === CAP - 1
      ? {
          toolChoice: 'none',
          instructions:
            `${instructions}\nYou have run out of steps. Answer from ` +
            'what the tools returned and name any part you did not ' +
            'get to check.',
        }
      : undefined,
});
const last = await capped.generate({ prompt });
console.log(last.steps.length, 'steps:', last.text);
