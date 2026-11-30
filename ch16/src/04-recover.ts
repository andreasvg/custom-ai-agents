import { setTimeout as sleep } from 'node:timers/promises';
import { mastra } from './mastra.ts';
import { store } from './store.ts';

// What a server does on boot: re-drive runs that were mid-step when
// the process died. The dead process's lease must lapse first, so
// we ask again until nothing is active.
const workflow = mastra.getWorkflow('damageCharge');
for (let attempt = 0; attempt < 10; attempt++) {
  const { total } = await workflow.listActiveWorkflowRuns();
  console.log('active runs:', total);
  if (total === 0) break;
  await mastra.restartAllActiveWorkflowRuns();
  await sleep(5_000);
}

const done = await workflow.listWorkflowRuns({ status: 'success' });
for (const { snapshot } of done.runs) {
  console.log(snapshot.result.outcome);
}
await store.close();
