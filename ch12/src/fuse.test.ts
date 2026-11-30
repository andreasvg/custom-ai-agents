import assert from 'node:assert/strict';
import { test } from 'node:test';
import { orQuery } from './fulltext.ts';
import { rrf } from './fuse.ts';
import type { Hit } from './search.ts';

const h = (id: number): Hit => ({ id, docId: 'd', heading: '', body: '',
  access: 'public', score: 0 });

test('a chunk both lists rank well beats the top of one list', () => {
  const fused = rrf([[h(1), h(2), h(3)], [h(4), h(2), h(5)]]);
  assert.equal(fused[0].id, 2);
});

test('scores do not matter, only positions', () => {
  const big = { ...h(1), score: 1000 };
  assert.deepEqual(rrf([[big, h(2)], [h(2)]]).map((x) => x.id), [2, 1]);
});

test('a question becomes an OR query', () => {
  const q = orQuery('Do you refund? Refund me!');
  assert.equal(q, 'do | you | refund | me');
});
