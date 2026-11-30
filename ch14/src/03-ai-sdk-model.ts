import { createOpenAI } from '@ai-sdk/openai';
import { Agent } from '@mastra/core/agent';
import { config } from './config.ts';

// An AI SDK model object is accepted wherever Mastra takes a model.
const openai = createOpenAI({ apiKey: config.openaiApiKey });
const agent = new Agent({
  id: 'interop',
  name: 'Interop',
  instructions: 'Answer in one short sentence.',
  model: openai(config.chatModel),
});
const result = await agent.generate('Name one UK city with a depot.');
console.log(result.text);
