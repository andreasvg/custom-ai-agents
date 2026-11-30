import { hasToolCall, isStepCount, ToolLoopAgent } from 'ai';
import { instructions, session } from '../desk.ts';
import { tokenBudget } from '../budget.ts';
import { loopDetected } from '../detect.ts';
import { chatModel } from '../model.ts';
import { answerTools } from '../tools/index.ts';
import { replyRules } from './rules.ts';
import type { Outcome } from './types.ts';

const agent = new ToolLoopAgent({
  model: chatModel,
  instructions: `${instructions}\n\n${replyRules}\nIf the tools cannot ` +
    'answer, call handOver instead of guessing.',
  tools: answerTools(session),
  stopWhen: [
    isStepCount(8),
    tokenBudget(20_000),
    loopDetected,
    hasToolCall('handOver'),
  ],
});

export async function runAgent(email: string): Promise<Outcome> {
  const result = await agent.generate({
    prompt: `Email:\n${email}\n\nDraft the reply.`,
  });
  const calls = result.steps.flatMap((s) => s.toolCalls);
  const handed = calls.find((c) => c.toolName === 'handOver');
  const base = {
    modelCalls: result.steps.length,
    toolCalls: calls.length,
    tokens: result.usage.totalTokens ?? 0,
  };
  if (handed) {
    const { reason } = handed.input as { reason: string };
    return { kind: 'handover', text: reason, ...base };
  }
  const kind = result.text ? 'reply' : 'none';
  return { kind, text: result.text, ...base };
}
