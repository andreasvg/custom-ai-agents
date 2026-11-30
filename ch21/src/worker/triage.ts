import type { Job } from 'pg-boss';
import type { Pool } from 'pg';
import type { LanguageModel } from 'ai';
import { classifyEnquiry } from '../ai/classify.ts';
import type { ClaimsPort } from '../claims/port.ts';
import { claimFromEmail, routeFor } from './route.ts';
import type { TriageJob } from '../queue.ts';
import { inJob } from '../obs/job.ts';

export type TriageDeps = {
  pool: Pool;
  model: LanguageModel;
  claims: ClaimsPort;
};

export function triageHandler(deps: TriageDeps) {
  return async ([job]: Job<TriageJob>[]) => {
    const { rows } = await deps.pool.query(
      `select sender, subject, body from inbound_messages
        where message_id = $1`,
      [job.data.messageId],
    );
    if (!rows[0]) throw new Error(`no message ${job.data.messageId}`);
    const { sender, subject, body } = rows[0];
    // The customer's email domain stands in for the tenant.
    const tenant = String(sender).split('@').at(-1)!;
    const ctx = { tenant, messageId: job.data.messageId };
    return inJob(ctx, () => triage(deps, job, subject, body));
  };
}

async function triage(
  deps: TriageDeps,
  job: Job<TriageJob>,
  subject: string,
  body: string,
) {
  const result = await classifyEnquiry(`${subject}\n\n${body}`, {
    model: deps.model,
    abortSignal: job.signal,
  });
  let route = routeFor(result);
  let status =
    result.status === 'classified' ? 'routed' : 'needs_person';
  let runId: string | null = null;

  if (route === 'damage-claim') {
    const claim = claimFromEmail(job.data.messageId, body, result);
    if (claim) {
      // The run id comes from the message id: a retried job finds
      // the run it already started instead of starting another.
      runId = `claim-${job.data.messageId}`;
      const started = await deps.claims.start(runId, claim);
      if (started === 'suspended') status = 'awaiting_approval';
      // Still mid-step in a process that has gone: let the job
      // retry once boot recovery has re-driven the run.
      else if (started === 'running') {
        throw new Error(`run ${runId} is still running`);
      } else if (started === 'failed') status = 'needs_person';
    } else {
      route = 'manual-review';
      status = 'needs_person';
    }
  }
  await deps.pool.query(
    `update inbound_messages
        set status = $2, route = $3, result = $4, run_id = $5
      where message_id = $1`,
    [job.data.messageId, status, route, JSON.stringify(result), runId],
  );
  return { route, retries: job.retryCount };
}
