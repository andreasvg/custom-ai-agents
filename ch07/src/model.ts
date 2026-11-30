import { createOpenAI } from '@ai-sdk/openai';
import { config } from './config.ts';

// The one place that knows which provider and model we use.
const openai = createOpenAI({ apiKey: config.openaiApiKey });

export const chatModel = openai(config.chatModel);
