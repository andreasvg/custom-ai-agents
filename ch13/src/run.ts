import type { PgBoss } from 'pg-boss';
import { pool } from './db.ts';
import type { Outcome } from './ingest.ts';
import { enqueueDirectory } from './enqueue.ts';
import { INGEST, registerWorkers, startBoss, SWEEP } from './queue.ts';

// One ingestion run: send the jobs, let the workers empty the
// queue, report what each job returned. In production the workers
// run all the time and nothing calls `drain`; it exists for scripts
// and tests that need to wait until the queue is idle.
export async function runOnce(boss: PgBoss, root: string) {
  // The database clock stamps jobs, so read the time from it too.
  const { rows } = await pool.query('SELECT clock_timestamp() AS t');
  const since: Date = rows[0].t;
  await enqueueDirectory(boss, root);
  const { processed, failed } = await boss.drain();
  const jobs = (await boss.findJobs<object>(INGEST)).filter(
    (j) => j.createdOn >= since,
  );
  const outcomes = jobs.map((j) => j.output as Outcome);
  const same = outcomes.filter((o) => o.action === 'unchanged');
  console.log(`  unchanged: ${same.length} documents`);
  for (const o of outcomes.filter((o) => o.action !== 'unchanged')) {
    console.log(
      `  ${o.action.padEnd(9)} ${o.docId.padEnd(24)}`,
      `chunks=${o.chunks} embedded=${o.embedded}`,
    );
  }
  const [sweep] = (await boss.findJobs<object>(SWEEP)).filter(
    (j) => j.createdOn >= since,
  );
  const removed = (sweep?.output as { removed: string[] })?.removed ?? [];
  console.log(`  removed: ${removed.join(', ') || 'none'}`);
  console.log(`  jobs processed=${processed} failed=${failed}`);
}

export async function withBoss(fn: (b: PgBoss) => Promise<void>) {
  const boss = await startBoss();
  try {
    await registerWorkers(boss);
    await fn(boss);
  } finally {
    await boss.stop({ graceful: true });
    await pool.end();
  }
}
