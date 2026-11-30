import { setTimeout as sleep } from 'node:timers/promises';
import { storeAndEnqueue } from './api/inbox.ts';
import { Gate, limitModel } from './ai/gate.ts';
import { pool } from './db.ts';
import { reset } from './harness.ts';
import { mockProvider } from './mock.ts';
import { meterModel } from './obs/meter.ts';
import { startMetrics } from './obs/metrics.ts';
import { startBoss, TRIAGE } from './queue.ts';
import { registerWorkers } from './worker/register.ts';

const boss = await startBoss('worker');
await reset();
await pool.query('truncate llm_usage');

// Four calls at once against a provider that serves two.
const gate = new Gate(4);
await startMetrics({ boss, pool, queues: [TRIAGE], gate });
const provider = mockProvider({
  modelId: 'gpt-5.4-mini', latencyMs: 400, maxInFlight: 2,
});
const model = meterModel(limitModel(provider.model, gate), pool);

async function scrape(label: string) {
  const res = await fetch('http://127.0.0.1:7211/metrics');
  const text = await res.text();
  const lines = text
    .split('\n')
    .filter((l) => /^(queue_|provider_429)/.test(l))
    .map((l) =>
      l.replace(/,?otel_scope_name="pickle"/, '').replace('{}', ''),
    );
  console.log(`--- ${label}\n${lines.join('\n')}`);
}

for (let i = 0; i < 20; i++) {
  await storeAndEnqueue(pool, boss, {
    messageId: `q-${i}`,
    from: 'depot@hirewell.example',
    subject: `Enquiry ${i}`,
    body: `Is a scissor lift free on ${i + 1} July?`,
  });
}
await sleep(3_000); // nobody is working yet
await scrape('20 jobs queued, no worker');

await registerWorkers({
  boss, pool, model, claims: undefined!, jobConcurrency: 8,
});
await sleep(1_500);
await scrape('worker running');
await sleep(15_000);
await scrape('16 seconds later');
console.log('provider rejected:', provider.state.rejected);
await boss.stop({ graceful: true, timeout: 10_000 });
await pool.end();
process.exit(0);
