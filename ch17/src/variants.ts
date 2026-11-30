import { Agent } from '@mastra/core/agent';
import { bookingsAgent, policyAgent } from './agents.ts';
import { toolsFor } from './boundaries.ts';
import { replyRules } from './compare/rules.ts';
import { instructions, session } from './desk.ts';
import { chatModel } from './model.ts';

// The only specialist that can write, and its write needs approval.
export const holdsAgent = new Agent({
  id: 'holds-agent',
  name: 'Holds',
  description:
    'Places a provisional stock hold for the customer, after checking ' +
    'availability. A person approves every hold.',
  instructions: `${instructions}\nWhen asked for a hold, check availability
and then call placeHold. A person approves every hold, so do not
ask the customer to confirm first.`,
  model: chatModel,
  tools: toolsFor('holds', session),
});

const supervise = `${replyRules}

You supervise specialists and hold no data yourself. Delegate to the
specialists you need. A specialist sees only what you send it, so put
every fact it needs in the request: references, dates, depots,
equipment. Write the reply from what they return. If the customer
asks for a refund, compensation or an exception, or a specialist
cannot answer, call handOver instead of guessing.`;

// The supervisor with one more specialist: the one that writes.
export const holdSupervisor = new Agent({
  id: 'hold-supervisor',
  name: 'Hold supervisor',
  instructions: supervise,
  model: chatModel,
  agents: { bookingsAgent, policyAgent, holdsAgent },
  tools: toolsFor('supervisor', session),
});

// The variant without a triage step: the supervisor routes itself.
export const directSupervisor = new Agent({
  id: 'direct-supervisor',
  name: 'Direct supervisor',
  instructions: supervise,
  model: chatModel,
  agents: { bookingsAgent, policyAgent },
  tools: toolsFor('supervisor', session),
});
