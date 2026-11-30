import { createOpenAI } from '@ai-sdk/openai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { config } from './config.ts';

// The one place that knows which provider and model we use.
function pick() {
  if (config.provider === 'ollama') {
    const ollama = createOpenAICompatible({
      name: 'ollama',
      baseURL: config.ollamaUrl,
      supportsStructuredOutputs: true,
    });
    return ollama(config.chatModel);
  }
  const openai = createOpenAI({ apiKey: config.openaiApiKey });
  return openai(config.chatModel);
}

export const chatModel = pick();
