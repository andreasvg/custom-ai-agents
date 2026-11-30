import { embed } from 'ai';
import { config } from './config.ts';
import { pool, toVectorLiteral } from './db.ts';
import { embeddingModel } from './model.ts';
import { questions as base } from './questions.ts';
import { hardQuestions } from './questions-hard.ts';

// Chapter 10's definition: of the true top k, how many did the
// approximate index return? The exact scan is the reference.
const sql = `SELECT id FROM chunks
              ORDER BY embedding <=> $1::halfvec LIMIT 5`;

async function ids(vector: string, useIndex: boolean) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    // Make the planner's choice for this transaction only.
    await c.query(useIndex
      ? 'SET LOCAL enable_seqscan = off'
      : 'SET LOCAL enable_indexscan = off');
    const { rows } = await c.query(sql, [vector]);
    await c.query('COMMIT');
    return new Set<number>(rows.map((r) => Number(r.id)));
  } finally {
    c.release();
  }
}

let found = 0;
let total = 0;
for (const { q } of [...base, ...hardQuestions]) {
  const { embedding } = await embed({ model: embeddingModel, value: q,
    dimensions: config.embeddingDimensions });
  const v = toVectorLiteral(embedding);
  const exact = await ids(v, false);
  const approx = await ids(v, true);
  found += [...exact].filter((id) => approx.has(id)).length;
  total += exact.size;
}
console.log(`index recall@5 against exact scan: ${found}/${total}`);
await pool.end();
