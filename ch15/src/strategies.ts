import type { MemoryConfig } from '@mastra/core/memory';
import { profileSchema } from './profile.ts';

// Chapter 13's strategies as Mastra options. The agent and the model
// stay the same; only this object changes.
const recent = { lastMessages: 4 }; // about Chapter 13's 60 tokens

export const strategies: Record<string, MemoryConfig> = {
  'full history': { lastMessages: 20 },
  'trim only': recent,
  'trim + semantic recall': {
    ...recent,
    semanticRecall: { topK: 3, messageRange: 1, scope: 'thread' },
  },
  'trim + working memory': {
    ...recent,
    workingMemory: { enabled: true, schema: profileSchema },
  },
  'trim + observational memory': {
    ...recent,
    observationalMemory: {
      model: 'openai/gpt-5.4-mini', // an id, not a config object
      observation: { messageTokens: 150 }, // default is 30,000
    },
  },
};
