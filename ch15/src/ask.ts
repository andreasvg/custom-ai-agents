import type { Agent } from '@mastra/core/agent';

// One turn: Mastra loads and stores the messages, keyed by the two
// ids. `inputTokens` adds up every model step in the turn.
export async function ask(
  agent: Agent,
  threadId: string,
  resourceId: string,
  text: string,
) {
  const r = await agent.generate(text, {
    memory: { thread: threadId, resource: resourceId },
  });
  return {
    text: r.text,
    inputTokens: r.usage.inputTokens ?? 0,
    steps: r.steps.length,
  };
}
