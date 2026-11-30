import { mastra } from './mastra.ts';
import { store } from './store.ts';

const agent = mastra.getAgent('refundAgent');
const [phase, runId] = process.argv.slice(2);

if (phase === 'ask') {
  const result = await agent.generate(
    'Refund £30 of the deposit on PPH-20931.',
  );
  console.log(result.finishReason, result.runId);
  console.log(result.suspendPayload?.toolName);
} else {
  // A new process: the pending call comes back from Postgres.
  const result = await agent.approveToolCallGenerate({ runId });
  console.log(result.finishReason, result.text);
}
await store.close();
