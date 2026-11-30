import { Agent } from '@mastra/core/agent';
import { instructions, session } from '../desk.ts';
import { chatModel } from '../model.ts';
import { answerTools } from '../tools/index.ts';
import { replyRules } from './rules.ts';
import type { Outcome } from './types.ts';

const agent = new Agent({
  id: 'compare-agent',
  name: 'Compare agent',
  instructions: `${instructions}\n\n${replyRules}\nIf the tools cannot ` +
    'answer, call handOver instead of guessing.',
  model: chatModel,
  tools: answerTools(session),
});

// Mastra's stopWhen takes the older AI SDK step shape, so the
// Chapter 8 conditions do not type-check. This one is written for it.
const handedOver = ({ steps }: { steps: any[] }) =>
  steps.at(-1)?.toolCalls.some((c: any) => c.toolName === 'handOver');

export async function runAgent(email: string): Promise<Outcome> {
  const result = await agent.generate(
    `Email:\n${email}\n\nDraft the reply.`,
    {
      maxSteps: 8,
      stopWhen: handedOver,
    },
  );
  const calls = result.steps.flatMap((s) => s.toolCalls);
  const handed = calls.find((c) => c.payload.toolName === 'handOver');
  const base = {
    modelCalls: result.steps.length,
    toolCalls: calls.length,
    tokens: result.totalUsage.totalTokens ?? 0,
  };
  if (handed) {
    const { reason } = handed.payload.args as { reason: string };
    return { kind: 'handover', text: reason, ...base };
  }
  const kind = result.text ? 'reply' : 'none';
  return { kind, text: result.text, ...base };
}
