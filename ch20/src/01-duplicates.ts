import { createApp } from './api/app.ts';
import { Gate, limitModel } from './ai/gate.ts';
import { pool } from './db.ts';
import { email, jobs, reset, waitFor } from './harness.ts';
import { mockProvider } from './mock.ts';
import { startBoss } from './queue.ts';
import { registerWorkers } from './worker/register.ts';

const boss = await startBoss('worker');
await reset();
const provider = mockProvider({ latencyMs: 200 });
const model = limitModel(provider.model, new Gate(4));
await registerWorkers({ boss, pool, model, claims: undefined! });
const app = createApp({ pool, boss });

const post = async (body: object) => {
  const res = await app.request('/inbound-email', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return `${res.status} ${JSON.stringify(await res.json())}`;
};

const mail = email('e-1001');
console.log('two deliveries at the same moment:');
for (const line of await Promise.all([post(mail), post(mail)])) {
  console.log(' ', line);
}
await waitFor(mail.messageId);
console.log('a third delivery, after the job finished:');
console.log(' ', await post(mail));

const { rows } = await pool.query(
  'select count(*)::int as n from inbound_messages',
);
console.log('rows in inbound_messages:', rows[0].n);
console.log('jobs by state:', await jobs());
console.log('model calls:', provider.state.calls);

// For contrast: a singleton key on a standard queue stops nothing.
await boss.createQueue('key-only', { policy: 'standard' });
const opts = { singletonKey: 'e-1001' };
const sent = await Promise.all([
  boss.send('key-only', {}, opts),
  boss.send('key-only', {}, opts),
]);
const created = sent.filter(Boolean).length;
console.log('same key, standard queue, jobs created:', created);
await boss.deleteQueue('key-only');

await boss.stop({ graceful: true });
await pool.end();
