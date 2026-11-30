import { setTimeout as sleep } from 'node:timers/promises';
import { mastra } from './mastra.ts';
import type { Claim } from './claims.ts';

// The only part of the app that knows Mastra exists. The worker
// sees this interface, so tests can replace it.
export interface ClaimsPort {
  /** Start the run unless it already exists. Returns its status. */
  start(runId: string, claim: Claim): Promise<string>;
  /** Resume a suspended run; for a finished run, report its status. */
  decide(runId: string, approved: boolean, by: string): Promise<string>;
}

const workflow = () => mastra.getWorkflow('damageCharge');

export const mastraClaims: ClaimsPort = {
  async start(runId, claim) {
    const existing = await workflow().getWorkflowRunById(runId);
    if (existing) return existing.status ?? 'exists';
    const run = await workflow().createRun({ runId });
    const result = await run.start({ inputData: claim });
    return result.status;
  },
  async decide(runId, approved, by) {
    const existing = await workflow().getWorkflowRunById(runId);
    if (existing?.status !== 'suspended') return existing?.status ?? 'unknown';
    const run = await workflow().createRun({ runId });
    const result = await run.resume({
      step: 'manager-approval',
      resumeData: { approved, approver: by },
    });
    return result.status;
  },
};

// A run is bound to the process that started it. After a crash, ask
// Mastra to re-drive runs left mid-step, and ask again until the dead
// process's lease has lapsed and nothing is active.
export async function recoverRuns(attempts = 8) {
  for (let i = 0; i < attempts; i++) {
    const { total } = await workflow().listActiveWorkflowRuns();
    if (total === 0) return;
    await mastra.restartAllActiveWorkflowRuns();
    await sleep(5_000);
  }
}
