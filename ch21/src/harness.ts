import { setTimeout as sleep } from 'node:timers/promises';
import { pool } from './db.ts';
import { DECIDE, TRIAGE, TRIAGE_DEAD } from './queue.ts';

// Helpers for the demonstration scripts, not for the services.
export { email } from './emails.ts';

export async function reset() {
  await pool.query('truncate inbound_messages, response_cache');
  await pool.query('delete from pgboss.job where name = any($1)', [
    [TRIAGE, TRIAGE_DEAD, DECIDE],
  ]);
}

export async function waitFor(id: string, ms = 120_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const { rows } = await pool.query(
      'select status, route from inbound_messages where message_id = $1',
      [id],
    );
    if (rows[0] && rows[0].status !== 'received') return rows[0];
    await sleep(100);
  }
  throw new Error(`timed out waiting for ${id}`);
}

export async function jobs(name = TRIAGE) {
  const { rows } = await pool.query(
    `select state, retry_count, count(*)::int as n from pgboss.job
      where name = $1 group by 1, 2 order by 1, 2`,
    [name],
  );
  return rows;
}
