import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });

const result = await generateText({
  model: openai('gpt-5.4-mini'),
  prompt: 'In one sentence, what does an equipment-hire company do?',
});

console.log(result.text);
