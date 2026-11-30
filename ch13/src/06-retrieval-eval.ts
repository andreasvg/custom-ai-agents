import { pool } from './db.ts';
import { hybridSearch } from './hybrid.ts';
import { mean, recallAtK, reciprocalRank } from './metrics.ts';
import { questions as base } from './questions.ts';
import { hardQuestions } from './questions-hard.ts';
import { rerankHits } from './rerank.ts';
import { search } from './search.ts';

const filters = { audience: 'staff' } as const;
const all = [...base, ...hardQuestions];

// Relevant = every chunk of the right document that contains the
// answer phrase. A person wrote the phrase, not the retriever.
async function relevantIds(doc: string, answer: string) {
  const { rows } = await pool.query(
    `SELECT id FROM chunks WHERE doc_id = $1
        AND position(lower($2) IN lower(heading || ' ' || body)) > 0`,
    [doc, answer],
  );
  return new Set<number>(rows.map((r) => Number(r.id)));
}

const methods = {
  vector: (q: string) => search(q, filters, 10),
  hybrid: (q: string) => hybridSearch(q, filters, 10),
  'hybrid+rerank': async (q: string) =>
    rerankHits(q, await hybridSearch(q, filters, 10), 10),
};

console.log('method          MRR    recall@1  recall@3  recall@5');
for (const [name, run] of Object.entries(methods)) {
  const rr: number[] = [];
  const r = { 1: [] as number[], 3: [] as number[], 5: [] as number[] };
  for (const { q, doc, answer } of all) {
    const rel = await relevantIds(doc, answer);
    const ids = (await run(q)).map((h) => h.id);
    rr.push(reciprocalRank(ids, rel));
    for (const k of [1, 3, 5] as const) {
      r[k].push(recallAtK(ids, rel, k));
    }
  }
  console.log(
    name.padEnd(15),
    mean(rr).toFixed(2).padEnd(6),
    ...[1, 3, 5].map((k) => mean(r[k as 1]).toFixed(2).padEnd(9)),
  );
}
await pool.end();
