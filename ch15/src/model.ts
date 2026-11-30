import { config } from './config.ts';

// The one place that knows which provider and models we use.
// Mastra resolves "provider/model" ids itself; we pass the key
// explicitly rather than rely on the router reading the environment.
export const chatModel = {
  id: `openai/${config.chatModel}`,
  apiKey: config.openaiApiKey,
} as const;

export const embedderModel = {
  id: `openai/${config.embeddingModel}`,
  apiKey: config.openaiApiKey,
} as const;
