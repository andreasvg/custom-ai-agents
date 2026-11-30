import { questions as base } from './questions.ts';
import { hardQuestions } from './questions-hard.ts';
import { pool } from './db.ts';
import { textSearch } from './fulltext.ts';
import { hybridSearch } from './hybrid.ts';
import { rerankHits } from './rerank.ts';
import { type Hit, search } from './search.ts';

// `hard` runs the second set; the default is Chapter 11's 16.
const questions = process.argv[2] === 'hard' ? hardQuestions : base;
const n = questions.length;
// Same test as Chapter 11: a hit comes from the right document and
// contains the answer phrase. Staff see everything.
const filters = { audience: 'staff' } as const;
const good = (h: Hit | undefined, i: number) =>
  h?.docId === questions[i].doc && h.body.includes(questions[i].answer);

// Each method returns its top ten; reranking reorders hybrid's ten.
const methods: Record<string, (q: string) => Promise<Hit[]>> = {
  vector: (q) => search(q, filters, 10),
  'full-text': (q) => textSearch(q, filters, 10),
  hybrid: (q) => hybridSearch(q, filters, 10),
  'hybrid+rerank': async (q) =>
    rerankHits(q, await hybridSearch(q, filters, 10), 10),
};

console.log('method          hit@1  hit@3  hit@10');
for (const [name, run] of Object.entries(methods)) {
  const rank: number[] = [];
  for (const [i, { q }] of questions.entries()) {
    const hits = await run(q);
    rank.push(hits.findIndex((h) => good(h, i)));
  }
  const within = (k: number) => rank.filter((r) => r >= 0 && r < k);
  console.log(
    `${name.padEnd(15)} ${within(1).length}/${n}`.padEnd(24) +
      `${within(3).length}/${n}`.padEnd(7) +
      `${within(10).length}/${n}`,
  );
}
await pool.end();
