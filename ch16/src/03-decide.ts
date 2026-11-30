import { mastra } from './mastra.ts';
import { store } from './store.ts';

const [runId, verdict] = process.argv.slice(2); // approve | reject

const workflow = mastra.getWorkflow('damageCharge');
const run = await workflow.createRun({ runId });
const result = await run.resume({
  step: 'manager-approval',
  resumeData: {
    approved: verdict === 'approve',
    approver: 'operations manager',
  },
});

console.log('status:', result.status);
if (result.status === 'success') {
  const { explanation: _text, ...outcome } = result.result;
  console.log(outcome);
}
await store.close();
