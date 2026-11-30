import type { Job } from 'pg-boss';
import type { Pool } from 'pg';
import type { ClaimsPort } from '../claims/port.ts';
import type { DecideJob } from '../queue.ts';

export function decideHandler(deps: { pool: Pool; claims: ClaimsPort }) {
  return async ([job]: Job<DecideJob>[]) => {
    const { runId, approved, by } = job.data;
    const status = await deps.claims.decide(runId, approved, by);
    await deps.pool.query(
      `update inbound_messages set status = $2 where run_id = $1`,
      [runId, status === 'success' ? 'decided' : status],
    );
    return { status };
  };
}
