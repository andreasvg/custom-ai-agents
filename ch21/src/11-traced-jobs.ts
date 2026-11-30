import { storeAndEnqueue } from './api/inbox.ts';
import { cacheModel, PgResponseStore } from './ai/cache.ts';
import { Gate, limitModel } from './ai/gate.ts';
import { chatModel } from './ai/model.ts';
import { pool } from './db.ts';
import { reset, waitFor } from './harness.ts';
import { budgetModel } from './obs/budget.ts';
import { meterModel } from './obs/meter.ts';
import { startTracing } from './obs/tracing.ts';
import { startBoss } from './queue.ts';
import { registerWorkers } from './worker/register.ts';

const stopTracing = startTracing('ch21-worker');
const boss = await startBoss('worker');
await reset();
await pool.query('truncate llm_usage');

const gate = new Gate(2);
const cached = cacheModel(
  limitModel(chatModel, gate),
  new PgResponseStore(pool),
);
// The same model twice: this run is about metering, not fallback.
const model = meterModel(
  budgetModel({
    primary: cached,
    cheaper: cached,
    pool,
    defaultMicroUsd: 50_000,
  }),
  pool,
);
await registerWorkers({ boss, pool, model, claims: undefined! });

const senders = ['depot@hirewell.example', 'ops@marquee-co.example'];
const ids: string[] = [];
for (let i = 0; i < 6; i++) {
  const messageId = `trace-${i}`;
  ids.push(messageId);
  await storeAndEnqueue(pool, boss, {
    messageId,
    from: senders[i % 2],
    subject: `Availability, ${i + 1} July`,
    body: `Is a scissor lift free on ${i + 1} July at Leeds?`,
  });
}
for (const id of ids) await waitFor(id);

const { rows } = await pool.query(
  `select tenant, count(*)::int as calls,
          sum(input_tokens)::int as input,
          sum(cached_tokens)::int as cached,
          sum(output_tokens)::int as output,
          sum(cost_micro_usd)::int as micro_usd
     from llm_usage group by tenant order by tenant`,
);
console.table(rows);
await boss.stop({ graceful: true, timeout: 10_000 });
await stopTracing();
await pool.end();
