import { mastra } from './mastra.ts';
import { store } from './store.ts';

// A fresh process: nothing is in memory, so everything printed here
// came out of Postgres.
const workflow = mastra.getWorkflow('damageCharge');
const { runs, total } = await workflow.listWorkflowRuns({
  status: 'suspended',
});
console.log(`${total} suspended`);
for (const run of runs) {
  const step = run.snapshot.context['manager-approval'];
  console.log(run.runId, step.suspendPayload);
}
await store.close();
