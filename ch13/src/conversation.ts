import { pool } from './db.ts';

export type Message = { role: 'user' | 'assistant'; content: string };

export type Thread = {
  id: string;
  resourceId: string;
  summary: string;
  summarised: number;
};

// Chapter 4's store, now in Postgres, plus the rolling summary.
export async function createThread(resourceId: string) {
  const { rows } = await pool.query(
    'INSERT INTO threads (resource_id) VALUES ($1) RETURNING id',
    [resourceId],
  );
  return rows[0].id as string;
}

export async function getThread(id: string): Promise<Thread> {
  const { rows } = await pool.query(
    'SELECT id, resource_id, summary, summarised FROM threads ' +
      'WHERE id = $1',
    [id],
  );
  if (!rows[0]) throw new Error(`No thread ${id}`);
  const r = rows[0];
  return { id: r.id, resourceId: r.resource_id, summary: r.summary,
    summarised: r.summarised };
}

export async function history(id: string): Promise<Message[]> {
  const { rows } = await pool.query(
    'SELECT role, content FROM messages WHERE thread_id = $1 ' +
      'ORDER BY id',
    [id],
  );
  return rows;
}

export async function append(id: string, messages: Message[]) {
  for (const m of messages) {
    await pool.query(
      'INSERT INTO messages (thread_id, role, content) ' +
        'VALUES ($1, $2, $3)',
      [id, m.role, m.content],
    );
  }
}

export async function saveSummary(
  id: string,
  summary: string,
  summarised: number,
) {
  await pool.query(
    'UPDATE threads SET summary = $2, summarised = $3 WHERE id = $1',
    [id, summary, summarised],
  );
}
