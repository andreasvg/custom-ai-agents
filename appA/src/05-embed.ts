import { embed } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

const question = 'What happens if I cancel the day before?';

const local = createOpenAICompatible({
  name: 'ollama',
  baseURL: 'http://127.0.0.1:7300/v1',
}).embeddingModel('nomic-embed-text');
const hosted = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}).embedding('text-embedding-3-small');

const models = { local, hosted };
for (const [name, model] of Object.entries(models)) {
  const { embedding, usage } = await embed({ model, value: question });
  console.log(name, 'dimensions:', embedding.length,
    'tokens:', usage.tokens);
}
