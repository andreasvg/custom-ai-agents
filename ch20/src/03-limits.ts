import { storeAndEnqueue } from './api/inbox.ts';
import { Gate, limitModel } from './ai/gate.ts';
import { pool } from './db.ts';
import { reset } from './harness.ts';
import { mockProvider } from './mock.ts';
import { startBoss, TRIAGE } from './queue.ts';
import { registerWorkers } from './worker/register.ts';

// A pretend provider that answers in one second and serves four calls at
// once; a fifth at the same moment gets a 429. 24 enquiries arrive
// together and the worker may run 12 jobs at once.
const JOBS = 24;

async function run(cap: number) {
  const boss = await startBoss('worker');
  await reset();
  const provider = mockProvider({ latencyMs: 1_000, maxInFlight: 4 });
  const gate = new Gate(cap);
  await registerWorkers({
    boss,
    pool,
    model: limitModel(provider.model, gate),
    claims: undefined!,
    jobConcurrency: 12,
  });
  const start = Date.now();
  for (let i = 0; i < JOBS; i++) {
    await storeAndEnqueue(pool, boss, {
      messageId: `m-${cap}-${i}`,
      from: 'x@example.com',
      subject: `Enquiry ${i}`,
      body: `Is a scissor lift free on ${i + 1} July?`,
    });
  }
  for (;;) {
    const { rows } = await pool.query(
      `select count(*)::int as n from pgboss.job
        where name = $1 and state in ('completed', 'failed')`,
      [TRIAGE],
    );
    if (rows[0].n === JOBS) break;
    await new Promise((r) => setTimeout(r, 50));
  }
  const secs = (Date.now() - start) / 1000;
  const { rows } = await pool.query(
    `with t as (
       select extract(epoch from completed_on - created_on) secs,
              state, retry_count
         from pgboss.job where name = $1)
     select percentile_cont(0.5) within group (order by secs) p50,
            percentile_cont(0.95) within group (order by secs) p95,
            count(*) filter (where state = 'failed')::int failed,
            sum(retry_count)::int job_retries
       from t`,
    [TRIAGE],
  );
  const r = rows[0];
  console.log(
    `cap ${String(cap).padStart(3)}: ${secs.toFixed(1)}s`,
    `${(JOBS / secs).toFixed(1)} jobs/s`,
    `p50 ${(+r.p50).toFixed(1)}s p95 ${(+r.p95).toFixed(1)}s`,
    `429s ${provider.state.rejected}`,
    `calls ${provider.state.calls} failed ${r.failed}`,
  );
  await boss.stop({ graceful: true });
}

for (const cap of [1, 2, 4, 8, 100]) await run(cap);
await pool.end();
