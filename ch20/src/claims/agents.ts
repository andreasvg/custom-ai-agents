import { Agent } from '@mastra/core/agent';
import { chatModel } from './model.ts';

export const explainer = new Agent({
  id: 'charge-explainer',
  name: 'Charge explainer',
  instructions: `You write the short explanation that goes to a
Pickle & Pulley Hire customer about a damage charge. Use British
English, a polite and plain tone, and at most four sentences. State
only the facts you are given: never invent figures, dates or
policy, and never promise a refund or a waiver. The decision has not
yet been made, so write as if the amounts are proposed.`,
  model: chatModel,
});
