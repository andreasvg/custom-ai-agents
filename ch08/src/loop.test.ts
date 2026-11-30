import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { generateText, hasToolCall, isStepCount, tool } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';
import { z } from 'zod';
import { holds } from './data/fixture.ts';
import { session } from './desk.ts';
import { tokenBudget } from './budget.ts';
import { diagnoseLoop, loopDetected } from './detect.ts';
import { runLoop } from './loop.ts';
import { scriptedModel, type Plan } from './mock.ts';
import { answerTools, deskApproval, deskTools } from './tools/index.ts';

const lookup = { tool: 'lookupBooking', input: { reference: 'PPH-20931' } };
const avail = {
  tool: 'checkAvailability',
  input: {
    depot: 'York',
    equipment: 'scissor-lift',
    from: '2026-12-15',
    to: '2026-12-18',
  },
};
const base = { instructions: 'test', prompt: 'Is PPH-20931 confirmed?' };

beforeEach(() => {
  holds.length = 0;
});

test('a healthy run is not flagged as a loop', async () => {
  const plan: Plan[] = [lookup, avail, 'Yes, and one is free.'];
  const result = await generateText({
    ...base,
    model: scriptedModel((n) => plan[n]!),
    tools: answerTools(session),
    stopWhen: [isStepCount(20), loopDetected],
  });
  assert.equal(result.steps.length, 3);
  assert.equal(diagnoseLoop(result.steps), undefined);
});

test('the hand-written loop stops on a repeated call', async () => {
  const result = await runLoop({
    ...base,
    model: scriptedModel(() => lookup),
    tools: answerTools(session),
    messages: [{ role: 'user', content: base.prompt }],
    stopWhen: [isStepCount(20), loopDetected],
  });
  assert.equal(result.stoppedBy, 'stop-condition');
  assert.equal(result.steps.length, 3);
  assert.match(diagnoseLoop(result.steps)!, /repeated call/);
});

test('oscillation is caught before three repeats', async () => {
  const result = await generateText({
    ...base,
    model: scriptedModel((n) => (n % 2 ? avail : lookup)),
    tools: answerTools(session),
    stopWhen: [isStepCount(20), loopDetected],
  });
  assert.equal(result.steps.length, 4);
  assert.match(diagnoseLoop(result.steps)!, /oscillating/);
});

test('new arguments with the same error is no progress', async () => {
  const down = tool({
    description: 'Check stock at a depot.',
    inputSchema: z.object({ day: z.string() }),
    execute: async () => ({ error: 'temporarily_unavailable' }),
  });
  const result = await generateText({
    ...base,
    model: scriptedModel((n) => ({
      tool: 'checkStock',
      input: { day: `2026-12-${10 + n}` },
    })),
    tools: { checkStock: down },
    stopWhen: [isStepCount(20), loopDetected],
  });
  assert.equal(result.steps.length, 4);
  assert.match(diagnoseLoop(result.steps)!, /no progress/);
});

test('the token budget stops a run that keeps finding new things', async () => {
  const day = (n: number) => ({
    tool: 'checkAvailability',
    input: { ...avail.input, from: `2026-12-${10 + n}`, to: `2026-12-${10 + n}` },
  });
  const result = await generateText({
    ...base,
    model: scriptedModel((n) => day(n), 1_000),
    tools: answerTools(session),
    stopWhen: [isStepCount(20), loopDetected, tokenBudget(5_000)],
  });
  assert.equal(result.steps.length, 5);
  assert.equal(diagnoseLoop(result.steps), undefined);
});

test('a handOver call is a done signal', async () => {
  const handOver = { tool: 'handOver', input: { reason: 'No reference.' } };
  const result = await generateText({
    ...base,
    model: scriptedModel(() => handOver),
    tools: answerTools(session),
    stopWhen: [isStepCount(20), hasToolCall('handOver')],
  });
  assert.equal(result.steps.length, 1);
});

test('a gated write waits for approval and then runs', async () => {
  const hold = {
    tool: 'placeHold',
    input: {
      depot: 'Leeds',
      equipment: 'generator',
      quantity: 1,
      from: '2026-12-15',
      to: '2026-12-18',
    },
  };
  const plan: Plan[] = [hold, 'Done.'];
  const settings = {
    instructions: base.instructions,
    model: scriptedModel((n) => plan[n]!),
    tools: deskTools(session),
    toolApproval: deskApproval,
    stopWhen: [isStepCount(5)],
  };
  const messages = [{ role: 'user' as const, content: base.prompt }];
  const first = await runLoop({ ...settings, messages });
  assert.equal(first.stoppedBy, 'approval');
  assert.equal(holds.length, 0);

  const [request] = first.steps[0]!.content.filter(
    (part) => part.type === 'tool-approval-request',
  );
  const second = await runLoop({
    ...settings,
    messages: [
      ...first.messages,
      {
        role: 'tool',
        content: [
          {
            type: 'tool-approval-response',
            approvalId: request!.approvalId,
            approved: true,
          },
        ],
      },
    ],
  });
  assert.equal(second.stoppedBy, 'model');
  assert.equal(holds.length, 1);
});

test('a total timeout aborts a model call that never returns', async () => {
  const hung = new MockLanguageModelV4({
    doGenerate: ({ abortSignal }) =>
      new Promise((_resolve, reject) => {
        abortSignal?.addEventListener('abort', () =>
          reject(abortSignal.reason),
        );
      }),
  });
  await assert.rejects(
    generateText({
      ...base,
      model: hung,
      maxRetries: 0,
      timeout: { totalMs: 50 },
    }),
    { name: 'TimeoutError' },
  );
});
