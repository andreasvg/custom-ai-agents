import { Gate, limitModel } from '../ai/gate.ts';
import { cacheModel, PgResponseStore } from '../ai/cache.ts';
import { chatModel } from '../ai/model.ts';
import { mastraClaims, recoverRuns } from '../claims/port.ts';
import { config } from '../config.ts';
import { pool } from '../db.ts';
import { startBoss } from '../queue.ts';
import { registerWorkers } from './register.ts';

const boss = await startBoss('worker');
const gate = new Gate(config.modelConcurrency);
const model = cacheModel(
  limitModel(chatModel, gate),
  new PgResponseStore(pool),
);
await registerWorkers({ boss, pool, model, claims: mastraClaims });
console.log('worker ready');

// Runs that were mid-step when the last worker died.
void recoverRuns().catch((e) => console.error('recovery:', e));

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await boss.stop({ graceful: true, timeout: 20_000 });
    await pool.end();
    process.exit(0);
  });
}
