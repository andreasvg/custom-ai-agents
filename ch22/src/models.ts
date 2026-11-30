import { createOpenAI } from '@ai-sdk/openai';
import { config } from './config.ts';

// The one place that knows which provider we use. Taking the model id
// as an argument lets a rollout run two models side by side.
const openai = createOpenAI({ apiKey: config.openaiApiKey });

export const modelFor = (id: string) => openai(id);
