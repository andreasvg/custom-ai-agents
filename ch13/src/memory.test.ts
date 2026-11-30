import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { pool } from './db.ts';
import { recall } from './recall.ts';
import { forget, remember } from './semantic.ts';

const a = 'TEST-A';
const b = 'TEST-B';
const clean = () =>
  pool.query('DELETE FROM memories WHERE resource_id LIKE $1',
    ['TEST-%']);
before(clean);
after(async () => {
  await clean();
  await pool.end();
});

test('one customer\'s notes never answer another\'s query', async () => {
  await remember(a, ['Collects from the Leeds depot, never delivery.']);
  await remember(b, ['Prefers invoices sent to the York office.']);
  const own = await recall(a, 'Where do we collect from?', 5, 0);
  const other = await recall(b, 'Where do we collect from?', 5, 0);
  assert.equal(own.length, 1);
  assert.match(own[0].note, /Leeds/);
  assert.equal(other.length, 1);
  assert.doesNotMatch(other[0].note, /Leeds/);
});

test('a forgotten note is gone, and only its owner can forget it',
  async () => {
    const [n] = await recall(a, 'Where do we collect from?', 1, 0);
    await forget(b, n.id);
    assert.equal((await recall(a, 'collect', 5, 0)).length, 1);
    await forget(a, n.id);
    assert.equal((await recall(a, 'collect', 5, 0)).length, 0);
  });
