import { questions } from './questions.ts';
import { pool } from './db.ts';
import { textSearch } from './fulltext.ts';
import { hybridSearch } from './hybrid.ts';
import { rerankHits } from './rerank.ts';
import { type Hit, search } from './search.ts';

// The question Chapter 11 left open, asked as a customer would.
const { q, answer } = questions[2];
const filters = { audience: 'public' } as const;
const show = (name: string, hits: Hit[]) => {
  const first = hits[0];
  const ok = first.body.includes(answer) ? 'answers' : 'MISSES';
  console.log(`${name.padEnd(14)} ${first.docId} / ${first.heading}`);
  console.log(`${''.padEnd(14)} first chunk ${ok}`);
};

console.log(q);
show('vector', await search(q, filters, 3));
show('full-text', await textSearch(q, filters, 3));
show('hybrid', await hybridSearch(q, filters, 3));
const pool10 = await hybridSearch(q, filters, 10);
show('hybrid+rerank', await rerankHits(q, pool10, 3));
await pool.end();
