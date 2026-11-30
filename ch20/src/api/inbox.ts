import type { Pool } from 'pg';
import type { PgBoss } from 'pg-boss';
import { TRIAGE } from '../queue.ts';
import type { TriageJob } from '../queue.ts';

type Email = {
  messageId: string;
  from: string;
  subject: string;
  body: string;
};

// The row and the job commit together or not at all. `on conflict do
// nothing` is the idempotency check: a second delivery of the same
// message id inserts nothing, so it enqueues nothing.
export async function storeAndEnqueue(
  pool: Pool,
  boss: PgBoss,
  email: Email,
): Promise<boolean> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const { rowCount } = await client.query(
      `insert into inbound_messages
         (message_id, sender, subject, body)
       values ($1, $2, $3, $4)
       on conflict (message_id) do nothing`,
      [email.messageId, email.from, email.subject, email.body],
    );
    const isNew = rowCount === 1;
    if (isNew) {
      const job: TriageJob = { messageId: email.messageId };
      await boss.send(TRIAGE, job, {
        db: { executeSql: (sql, values) => client.query(sql, values) },
      });
    }
    await client.query('commit');
    return isNew;
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}
