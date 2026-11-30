import { PgBoss } from 'pg-boss';
import { config } from './config.ts';
import { ingestFile } from './ingest.ts';
import { removeMissing } from './remove.ts';

export const INGEST = 'ingest-document';
export const SWEEP = 'remove-missing';

type IngestJob = { path: string };
type SweepJob = { root: string; present: string[] };

// pg-boss keeps its tables in its own `pgboss` schema in the same
// database, so the queue needs no extra service.
export async function startBoss(): Promise<PgBoss> {
  const boss = new PgBoss(config.databaseUrl);
  boss.on('error', (error) => console.error('pg-boss:', error));
  await boss.start();
  // `short`: at most one job per file waits in the queue. A second
  // request while one is waiting is dropped, which is safe because
  // the job reads the file when it runs, not when it is sent.
  await boss.createQueue(INGEST, {
    policy: 'short',
    retryLimit: 3,
    retryDelay: 2,
    retryBackoff: true,
    expireInSeconds: 300,
  });
  await boss.createQueue(SWEEP, { retryLimit: 1 });
  return boss;
}

export async function registerWorkers(boss: PgBoss): Promise<void> {
  await boss.work<IngestJob>(
    INGEST,
    { localConcurrency: 2 },
    async ([job]) => ingestFile(job.data.path),
  );
  await boss.work<SweepJob>(SWEEP, async ([job]) => ({
    removed: await removeMissing(job.data.present, job.data.root),
  }));
}
