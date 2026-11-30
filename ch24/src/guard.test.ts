import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkSql } from './sql-guard.ts';

const ok = ['SELECT count(*) FROM bookings',
  'WITH w AS (SELECT * FROM bookings) SELECT count(*) FROM w',
  'SELECT depot, sum(total_gbp) FROM analytics.bookings GROUP BY 1'];
const bad = ['DROP TABLE bookings', 'SELECT 1; SELECT 2',
  'SELECT * INTO t FROM bookings', 'SELECT pg_sleep(5)',
  'SELECT * FROM raw.customers', 'SELECT * FROM pg_roles',
  'SELECT email FROM customers', 'SELECT current_date',
  'SELECT * FROM bookings FOR UPDATE',
  'WITH x AS (DELETE FROM bookings RETURNING 1) SELECT * FROM x',
  "SELECT * FROM generate_series(1, 10)", 'SELEC nonsense'];

for (const s of ok) {
  test(`allows ${s}`, async () => assert.equal((await checkSql(s)).ok, true));
}
for (const s of bad) {
  test(`refuses ${s}`, async () => assert.equal((await checkSql(s)).ok, false));
}
