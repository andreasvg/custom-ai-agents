import { mastraFor } from './versioning/variants.ts';
import type { Variant } from './versioning/variants.ts';
import { store } from './store.ts';

const [runId, variant, stepId] = process.argv.slice(2);
const mastra = mastraFor(variant as Variant);
const workflow = mastra.getWorkflow('damageCharge');

try {
  const run = await workflow.createRun({ runId });
  const result = await run.resume({
    step: stepId,
    resumeData: { approved: true, approver: 'operations manager' },
  });
  console.log('status:', result.status);
  console.log(result.status === 'success' ? result.result : result);
} catch (error) {
  console.log('threw:', (error as any).id, '-', (error as Error).message);
}
await store.close();
