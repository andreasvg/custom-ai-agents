import { Mastra } from '@mastra/core/mastra';
import { explainer } from './agents.ts';
import { refundAgent } from './refund-agent.ts';
import { store } from './store.ts';
import { damageCharge } from './workflows/damage-charge.ts';

export const mastra = new Mastra({
  agents: { explainer, refundAgent },
  workflows: { damageCharge },
  storage: store,
});
