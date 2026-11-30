import { Mastra } from '@mastra/core/mastra';
import { explainer } from './agents.ts';
import { store } from './store.ts';
import { damageCharge } from './workflows/damage-charge.ts';

export const mastra = new Mastra({
  agents: { explainer },
  workflows: { damageCharge },
  storage: store,
});
