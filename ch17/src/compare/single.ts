import { Agent } from '@mastra/core/agent';
import { instructions, session } from '../desk.ts';
import { chatModel } from '../model.ts';
import { searchPolicy } from '../tools/search-policy.ts';
import { answerTools } from '../tools/index.ts';
import { replyRules } from './rules.ts';
import type { Outcome } from './types.ts';

// Chapter 14's agent, given the policy tool as well, so that it can
// answer everything the supervisor's specialists can between them.
const agent = new Agent({
  id: 'single-agent',
  name: 'Single agent',
  instructions: `${instructions}\n\n${replyRules}\nIf the tools cannot ` +
    'answer, call handOver instead of guessing.',
  model: chatModel,
  tools: { ...answerTools(session), searchPolicy: searchPolicy() },
});

const handedOver = ({ steps }: { steps: any[] }) =>
  steps.at(-1)?.toolCalls.some((c: any) => c.toolName === 'handOver');

export async function runSingle(email: string): Promise<Outcome> {
  const result = await agent.generate(
    `Email:\n${email}\n\nDraft the reply.`,
    { maxSteps: 8, stopWhen: handedOver },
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
  return { kind: result.text ? 'reply' : 'none', text: result.text, ...base };
}
