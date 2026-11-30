import { createOpenAI } from '@ai-sdk/openai';
import { secret } from '../config.ts';

// The one place that knows which provider and model we use. Only the
// worker imports this file, so only the worker needs the key.
const openai = createOpenAI({ apiKey: secret('OPENAI_API_KEY') });

export const chatModel = openai(process.env.CHAT_MODEL ?? 'gpt-5.4-mini');
