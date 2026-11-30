import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Hit } from './search.ts';
import { verify } from './verify.ts';

const hit: Hit = { id: 7, docId: 'deposits', heading: 'Withheld',
  body: 'The customer has fourteen days to dispute a charge.',
  access: 'public', score: 1 };
const cite = (quote: string, chunkId = 7) => ({
  status: 'answered' as const,
  answer: 'Fourteen days.',
  citations: [{ chunkId, quote }],
});

test('quotes must occur in the retrieved chunk', () => {
  const real = 'Fourteen DAYS to dispute a charge';
  assert.equal(verify(cite(real), [hit]).kind, 'answer');
  const made = 'The customer has thirty days to dispute';
  assert.equal(verify(cite(made), [hit]).kind, 'refusal');
  assert.equal(verify(cite('days'), [hit]).kind, 'refusal');
});

test('an answer with no citations is a refusal', () => {
  const draft = { ...cite('x'), citations: [] };
  assert.equal(verify(draft, [hit]).kind, 'refusal');
});
