import { Agent } from '@mastra/core/agent';
import { bookingsAgent, policyAgent, triageAgent } from './agents.ts';
import { toolsFor } from './boundaries.ts';
import { replyRules } from './compare/rules.ts';
import { session } from './desk.ts';
import { chatModel } from './model.ts';

const instructions = `${replyRules}

You supervise specialists and hold no data yourself. First delegate
to the triage agent. If it says PERSON: yes, call handOver with a
one-sentence reason and stop. Otherwise delegate to the specialists
it names. A specialist sees only what you send it, so put every fact
it needs in the request: references, dates, depots, equipment. Then
write the reply from what they return. If a specialist cannot
answer, call handOver instead of guessing.`;

export const supervisor = new Agent({
  id: 'supervisor',
  name: 'Supervisor',
  instructions,
  model: chatModel,
  // The keys become the delegation tools' names: agent-triageAgent.
  agents: { triageAgent, bookingsAgent, policyAgent },
  tools: toolsFor('supervisor', session),
});
