import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recallAtK, reciprocalRank } from './metrics.ts';

const relevant = new Set([7, 9]);

test('recall counts the share of relevant chunks in the top k', () => {
  assert.equal(recallAtK([1, 7, 2, 9], relevant, 2), 0.5);
  assert.equal(recallAtK([1, 7, 2, 9], relevant, 4), 1);
  assert.equal(recallAtK([1, 2, 3], relevant, 3), 0);
});

test('reciprocal rank uses the first relevant result only', () => {
  assert.equal(reciprocalRank([7, 1, 9], relevant), 1);
  assert.equal(reciprocalRank([1, 2, 9], relevant), 1 / 3);
  assert.equal(reciprocalRank([1, 2, 3], relevant), 0);
});

test('a repeated id is counted once', () => {
  assert.equal(recallAtK([7, 7, 7], relevant, 3), 0.5);
});
