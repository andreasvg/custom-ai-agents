import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { bookings } from './data.ts';
import { analystPool } from './db.ts';
import { gold } from './gold.ts';
import { runReadOnly } from './run-sql.ts';

after(() => analystPool.end());

const ref = async (id: string) => {
  const g = gold.find((x) => x.id === id);
  assert.ok(g?.sql);
  return (await runReadOnly(g.sql)).rows;
};

// The reference queries are checked against answers computed
// directly from the generated rows, in plain TypeScript.
test('total bookings', async () => {
  assert.equal((await ref('bookings'))[0]![0], bookings.length);
});
test('bookings on hire', async () => {
  const n = bookings.filter((b) => b.status === 'on-hire').length;
  assert.equal((await ref('on-hire'))[0]![0], n);
});
test('November revenue', async () => {
  const sum = bookings
    .filter((b) => b.status !== 'cancelled'
      && b.startsOn >= '2026-11-01' && b.startsOn < '2026-12-01')
    .reduce((s, b) => s + b.total, 0);
  const got = (await ref('nov-revenue'))[0]![0] as number;
  assert.ok(Math.abs(got - sum) < 0.01);
});
test('top depot', async () => {
  const by = new Map<string, number>();
  for (const b of bookings.filter((b) => b.status !== 'cancelled')) {
    by.set(b.depot, (by.get(b.depot) ?? 0) + b.total);
  }
  const best = [...by].sort((a, b) => b[1] - a[1])[0]![0];
  assert.equal((await ref('top-depot'))[0]![0], best);
});
test('top customers are unambiguous', async () => {
  const n = new Map<string, number>();
  for (const b of bookings.filter((b) => b.status !== 'cancelled')) {
    n.set(b.customerId, (n.get(b.customerId) ?? 0) + 1);
  }
  const counts = [...n.values()].sort((a, b) => b - a);
  assert.ok(counts[2]! > counts[3]!, 'a tie at third place');
});
