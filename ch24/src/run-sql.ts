import Cursor from 'pg-cursor';
import { db } from './config.ts';
import { analystPool } from './db.ts';

export type QueryResult = {
  columns: string[];
  rows: unknown[][];
  truncated: boolean;
};

// Layers 1, 3 and 4: the read-only role (connection), a read-only
// transaction with its own timeout, and a hard cap on rows fetched.
export async function runReadOnly(sql: string): Promise<QueryResult> {
  const client = await analystPool.connect();
  try {
    await client.query('BEGIN READ ONLY');
    await client.query(
      `SET LOCAL statement_timeout = ${db.statementTimeoutMs}`);
    const cursor = client.query(new Cursor<Record<string, unknown>>(sql));
    const found = await cursor.read(db.maxRows + 1); // one extra row
    await cursor.close();
    const columns = found[0] ? Object.keys(found[0]) : [];
    return {
      columns,
      rows: found.slice(0, db.maxRows)
        .map((r) => columns.map((c) => r[c])),
      truncated: found.length > db.maxRows,
    };
  } finally {
    await client.query('ROLLBACK').catch(() => {});
    client.release();
  }
}
