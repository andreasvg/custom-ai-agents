import { Mastra } from '@mastra/core/mastra';
import { deskAgent } from './agent.ts';
import { createMemory, storage } from './memory.ts';
import { profileSchema } from './profile.ts';

// What `mastra dev` and Chapter 14's Studio load: the agent, with
// Chapter 13's three kinds of memory, over one Postgres store.
const memory = createMemory({
  lastMessages: 20,
  semanticRecall: { topK: 3, messageRange: 1, scope: 'resource' },
  workingMemory: { enabled: true, schema: profileSchema },
});

export const mastra = new Mastra({
  agents: { deskAgent: deskAgent(memory) },
  storage,
});
