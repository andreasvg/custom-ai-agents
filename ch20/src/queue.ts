import { PgBoss } from 'pg-boss';
import type { Queue } from 'pg-boss';
import { config } from './config.ts';

export const TRIAGE = 'triage-email';
export const TRIAGE_DEAD = 'triage-email-dead';
export const DECIDE = 'decide-claim';

export type TriageJob = { messageId: string };
export type DecideJob = { runId: string; approved: boolean; by: string };

// Both services call this; it is safe to repeat. Only the worker
// runs the supervisor that expires and retries jobs.
export async function startBoss(role: 'api' | 'worker') {
  const boss = new PgBoss({
    connectionString: config.databaseUrl(),
    supervise: role === 'worker',
    superviseIntervalSeconds: config.superviseSeconds,
    monitorIntervalSeconds: config.superviseSeconds,
    schedule: false,
  });
  boss.on('error', (error) => console.error('pg-boss:', error));
  await boss.start();

  // `createQueue` leaves an existing queue alone, so `updateQueue`
  // applies changed settings. Policy is fixed at creation.
  const queues: Record<string, Omit<Queue, 'name'>> = {
    [TRIAGE_DEAD]: { retentionSeconds: 14 * 86_400 },
    [TRIAGE]: {
      retryLimit: 3,
      retryDelay: 5,
      retryBackoff: true,
      expireInSeconds: config.jobExpireSeconds,
      deadLetter: TRIAGE_DEAD,
    },
    // `short`: at most one decision waits per run.
    [DECIDE]: { policy: 'short', retryLimit: 2, retryDelay: 5 },
  };
  for (const [name, options] of Object.entries(queues)) {
    await boss.createQueue(name, options);
    const { policy: _policy, ...changeable } = options;
    await boss.updateQueue(name, changeable);
  }
  return boss;
}
