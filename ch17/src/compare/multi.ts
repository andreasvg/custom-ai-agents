import type { Agent } from '@mastra/core/agent';
import { delegationGuard } from '../guard.ts';
import { supervisor } from '../supervisor.ts';
import { directSupervisor } from '../variants.ts';
import type { Delegation, Outcome } from './types.ts';

const runWith = (agent: Agent) => async (email: string): Promise<Outcome> => {
  const hops = new Map<string, Delegation>();
  const guard = delegationGuard();
  const result = await agent.generate(
    `Email:\n${email}\n\nDraft the reply.`,
    {
      maxSteps: 12,
      delegation: {
        onDelegationStart: (c) => {
          const { primitiveId, prompt, toolCallId } = c;
          hops.set(toolCallId, {
            agent: primitiveId,
            prompt,
            reply: '',
            tokens: 0,
            toolCalls: [],
          });
          return guard.onDelegationStart!(c);
        },
        onDelegationComplete: (c) => {
          const { result: r, toolCallId } = c;
          const hop = hops.get(toolCallId)!;
          hop.reply = r?.text ?? '';
          hop.tokens = r?.usage?.totalTokens ?? 0;
          hop.toolCalls = (r?.subAgentToolResults ?? []).map(
            (t: any) => t.toolName ?? t.payload?.toolName,
          );
          return guard.onDelegationComplete!(c);
        },
      },
    },
  );
  const calls = result.steps
    .flatMap((s) => s.toolCalls)
    .filter((c) => !c.payload.toolName.startsWith('agent-'));
  const delegations = [...hops.values()];
  const nested = delegations.flatMap((h) => h.toolCalls);
  const handed = calls.find((c) => c.payload.toolName === 'handOver');
  const base = {
    modelCalls: result.steps.length,
    toolCalls: calls.length + nested.length,
    tokens:
      (result.totalUsage.totalTokens ?? 0) +
      delegations.reduce((n, h) => n + h.tokens, 0),
    delegations,
  };
  if (handed) {
    const { reason } = handed.payload.args as { reason: string };
    return { kind: 'handover', text: reason, ...base };
  }
  return { kind: result.text ? 'reply' : 'none', text: result.text, ...base };
};

export const runSupervisor = runWith(supervisor);
export const runDirect = runWith(directSupervisor);
