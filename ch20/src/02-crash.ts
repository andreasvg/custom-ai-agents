import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { pool } from './db.ts';
import { storeAndEnqueue } from './api/inbox.ts';
import { email, jobs, reset, waitFor } from './harness.ts';
import { startBoss } from './queue.ts';

const boss = await startBoss('api'); // sends only; runs no worker
await reset();

const flags = [
  '--env-file=../.env',
  '--env-file=config/host.env',
  '--env-file=config/crash.env',
];

// Start a worker as a separate process and watch its output.
function startWorker(latencyMs: number) {
  const child = spawn(
    process.execPath,
    [...flags, 'src/crash-worker.ts'],
    { env: { ...process.env, LATENCY_MS: String(latencyMs) } },
  );
  const lines = createInterface({ input: child.stdout });
  lines.on('line', (line) => console.log('   ', line));
  return { child, lines };
}
type Worker = ReturnType<typeof startWorker>;
const sees = (w: Worker, text: string) =>
  new Promise<void>((resolve) =>
    w.lines.on('line', (l) => l.includes(text) && resolve()),
  );

const mail = email('e-1002');
await storeAndEnqueue(pool, boss, mail);

console.log('worker 1 takes the job, then is killed mid-call:');
const first = startWorker(30_000);
await sees(first, 'model call started');
first.child.kill('SIGKILL');
await once(first.child, 'exit');
console.log('  job after the kill:', await jobs());

console.log('worker 2 starts; waiting for pg-boss to notice:');
const t0 = Date.now();
const second = startWorker(200);
const row = await waitFor(mail.messageId);
const secs = ((Date.now() - t0) / 1000).toFixed(1);
console.log(`  message ${row.status} after ${secs}s`);
console.log('  job at the end:', await jobs());

second.child.kill('SIGTERM');
await once(second.child, 'exit');
await boss.stop({ graceful: true });
await pool.end();
