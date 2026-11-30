import { Gate, limitModel } from './ai/gate.ts';
import { pool } from './db.ts';
import { mockProvider } from './mock.ts';
import { startBoss } from './queue.ts';
import { registerWorkers } from './worker/register.ts';

// A worker process for 02-crash.ts: a real pg-boss worker with a
// pretend model that takes LATENCY_MS to answer.
const boss = await startBoss('worker');
const { model } = mockProvider({
  latencyMs: Number(process.env.LATENCY_MS ?? 200),
  onStart: () => console.log(`model call started in pid ${process.pid}`),
});
await registerWorkers({
  boss,
  pool,
  model: limitModel(model, new Gate(2)),
  claims: undefined!,
});
console.log(`worker ready, pid ${process.pid}`);
