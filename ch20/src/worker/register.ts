import type { PgBoss } from 'pg-boss';
import type { LanguageModel } from 'ai';
import type { Pool } from 'pg';
import { config } from '../config.ts';
import type { ClaimsPort } from '../claims/port.ts';
import { DECIDE, TRIAGE } from '../queue.ts';
import type { DecideJob, TriageJob } from '../queue.ts';
import { decideHandler } from './decide.ts';
import { triageHandler } from './triage.ts';

export type WorkerDeps = {
  boss: PgBoss;
  pool: Pool;
  model: LanguageModel;
  claims: ClaimsPort;
  jobConcurrency?: number;
};

export async function registerWorkers(deps: WorkerDeps) {
  const { boss, ...rest } = deps;
  const localConcurrency = deps.jobConcurrency ?? config.jobConcurrency;
  await boss.work<TriageJob>(
    TRIAGE,
    { localConcurrency },
    triageHandler(rest),
  );
  await boss.work<DecideJob>(DECIDE, decideHandler(rest));
}
