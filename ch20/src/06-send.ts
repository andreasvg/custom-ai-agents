import { setTimeout as sleep } from 'node:timers/promises';
import { email } from './emails.ts';

// A client for the running stack: what the mail provider and the
// operations manager's screen would do.
const base = process.env.BASE_URL ?? 'http://127.0.0.1:7200';
const call = async (path: string, body?: object) => {
  const res = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};

async function settled(id: string, until: string[]) {
  for (let i = 0; i < 300; i++) {
    const { body } = await call(`/messages/${id}`);
    if (until.includes(body.status)) return body;
    await sleep(500);
  }
  throw new Error(`${id} did not settle`);
}

const ids = ['e-1001', 'e-1002', 'e-1003', 'e-1004'];
const stamp = Date.now(); // new message ids on every run
for (const id of ids) {
  const mail = { ...email(id), messageId: `${id}-${stamp}` };
  const first = await call('/inbound-email', mail);
  const again = await call('/inbound-email', mail);
  console.log(id, first.status, again.body.duplicate ? 'dup' : 'NEW');
}
for (const id of ids) {
  const row = await settled(`${id}-${stamp}`, [
    'routed',
    'needs_person',
    'awaiting_approval',
  ]);
  console.log(id.padEnd(7), row.status.padEnd(18), row.route);
}

const { body: waiting } = await call('/approvals');
console.log('awaiting the manager:', waiting.length);
const claim = waiting.find((w: any) => w.message_id.startsWith('e-1003'));
console.log(await call(`/approvals/${claim.run_id}`, { approved: true }));
const done = await settled(claim.message_id, ['decided']);
console.log(done.status, done.run_id);
