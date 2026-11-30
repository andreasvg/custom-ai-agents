import { mastra } from './mastra.ts';

// The same agent, fetched from the Mastra instance by its key.
const agent = mastra.getAgent('deskAgent');
const customer = 'CUST-REGISTERED';
const r = await agent.generate(
  'I am Sam Ellis. Please phone me rather than email.',
  { memory: { thread: 'registered-1', resource: customer } });
console.log(r.text);

const memory = await agent.getMemory();
const text = await memory?.getWorkingMemory({
  threadId: 'registered-1', resourceId: customer });
console.log('working memory:', text);
process.exit(0);
