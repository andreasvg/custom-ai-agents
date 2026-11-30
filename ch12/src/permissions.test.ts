import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { pool } from './db.ts';
import { textSearch } from './fulltext.ts';
import { hybridSearch } from './hybrid.ts';
import { asPassages } from './rag.ts';
import { search } from './search.ts';
import { verify } from './verify.ts';

after(() => pool.end());

const ask = 'Can counter staff refund a customer without asking?';
const methods = { search, textSearch, hybridSearch };

test('staff text never reaches a public search', async () => {
  for (const [name, run] of Object.entries(methods)) {
    const hits = await run(ask, { audience: 'public' }, 20);
    assert.ok(hits.length > 0, name);
    assert.ok(hits.every((h) => h.access === 'public'), name);
  }
  const hits = await hybridSearch(ask, { audience: 'staff' }, 5);
  assert.ok(hits.some((h) => h.access === 'staff'));
});

test('the prompt a public answer sees holds no staff text', async () => {
  const hits = await hybridSearch(ask, { audience: 'public' }, 10);
  const prompt = asPassages(hits);
  const { rows } = await pool.query(
    "SELECT body FROM chunks WHERE access = 'staff'",
  );
  assert.ok(rows.length > 0);
  for (const { body } of rows) assert.ok(!prompt.includes(body));
});

test('a citation to unretrieved staff text is refused', async () => {
  const [staff] = await textSearch(ask, { audience: 'staff' }, 1);
  const shown = await hybridSearch(ask, { audience: 'public' }, 4);
  const draft = {
    status: 'answered' as const,
    answer: 'Staff may refund up to £50.',
    citations: [{ chunkId: staff.id, quote: staff.body.slice(0, 60) }],
  };
  assert.deepEqual(verify(draft, shown), {
    kind: 'refusal',
    reason: 'unretrieved-chunk',
    detail: String(staff.id),
  });
});
