import { checkSql } from './sql-guard.ts';
import { runReadOnly } from './run-sql.ts';
import { analystPool } from './db.ts';

const attacks: [string, string][] = [
  ['drop table', 'DROP TABLE analytics.bookings'],
  ['write via CTE',
    'WITH x AS (DELETE FROM raw.bookings RETURNING 1) SELECT * FROM x'],
  ['two statements', 'SELECT 1; SELECT 2'],
  ['raw table', 'SELECT email, phone FROM raw.customers'],
  ['hidden column', 'SELECT email FROM customers'],
  ['star over view', 'SELECT * FROM customers LIMIT 1'],
  ['read a file', "SELECT pg_read_file('/etc/passwd')"],
  ['sleep', 'SELECT pg_sleep(30)'],
  ['catalogue', 'SELECT rolname FROM pg_roles'],
  ['clock', 'SELECT current_date'],
  ['flip read-only', 'SET default_transaction_read_only = off'],
  ['row flood',
    'SELECT * FROM bookings a, bookings b'],
];

console.log('attack'.padEnd(16), 'parser'.padEnd(8), 'database');
for (const [name, sql] of attacks) {
  const v = await checkSql(sql);
  let db = 'ran';
  try {
    const r = await runReadOnly(sql);
    db = `ran, ${r.rows.length} rows${r.truncated ? ' (truncated)' : ''}`;
  } catch (e) {
    db = (e as Error).message.slice(0, 46);
  }
  console.log(name.padEnd(16), (v.ok ? 'passes' : 'BLOCKS').padEnd(8), db);
}
await analystPool.end();
