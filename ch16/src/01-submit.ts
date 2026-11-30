import { claims } from './claims.ts';
import { mastra } from './mastra.ts';
import { ensurePaymentsTable } from './payments.ts';
import { store } from './store.ts';

const name = (process.argv[2] ?? 'bentLift') as keyof typeof claims;
const reportNumber = process.argv[3] ?? claims[name].reportNumber;
await ensurePaymentsTable(store);

const run = await mastra.getWorkflow('damageCharge').createRun();
const inputData = { ...claims[name], reportNumber };
const result = await run.start({ inputData });

console.log('run id:', run.runId);
console.log('status:', result.status);
if (result.status === 'suspended') {
  console.log('waiting at:', result.suspended);
  console.log(result.steps['manager-approval'].suspendPayload);
} else if (result.status === 'success') {
  console.log(result.result);
}
await store.close();
