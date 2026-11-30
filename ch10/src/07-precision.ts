import { embed, embedMany } from 'ai';
import { pool, toVectorLiteral } from './db.ts';
import { embeddingModel } from './model.ts';
import { loadPolicySections } from './policies.ts';

// Size of one stored value, as halfvec and as full-precision vector.
const size = await pool.query(
  `SELECT pg_column_size(embedding) AS halfvec_bytes,
          pg_column_size(embedding::vector) AS vector_bytes
     FROM scale_test LIMIT 1`,
);
console.log(size.rows[0]);

// Embed the sections once, keep the full-precision floats, and rank
// the same data both ways: as vector and as halfvec.
const sections = await loadPolicySections();
const { embeddings } = await embedMany({
  model: embeddingModel,
  values: sections.map((s) => `${s.heading}\n${s.body}`),
});
await pool.query('DROP TABLE IF EXISTS policy_full');
await pool.query(`CREATE TABLE policy_full (
  doc_id text, heading text, embedding vector(1536))`);
for (const [i, s] of sections.entries()) {
  await pool.query(
    'INSERT INTO policy_full VALUES ($1, $2, $3::vector)',
    [s.docId, s.heading, toVectorLiteral(embeddings[i])],
  );
}

const questions = [
  'Can I cancel a marquee booking at short notice?',
  'Do I need a licence to drive a scissor lift?',
  'When do I get my deposit back?',
  'Is theft covered by the damage waiver?',
  'How much does delivery cost?',
];
let identical = 0;
let worst = 0;
for (const value of questions) {
  const { embedding } = await embed({ model: embeddingModel, value });
  const q = toVectorLiteral(embedding);
  const [half, full] = await Promise.all([
    pool.query(
      `SELECT heading, embedding::halfvec <=> $1::halfvec AS d
         FROM policy_full ORDER BY d`, [q]),
    pool.query(
      `SELECT heading, embedding <=> $1::vector AS d
         FROM policy_full ORDER BY d`, [q]),
  ]);
  const order = (r: typeof half) => r.rows.map((x) => x.heading).join();
  if (order(half) === order(full)) identical++;
  worst = Math.max(worst, Math.abs(half.rows[0].d - full.rows[0].d));
}
console.log(`identical rankings: ${identical} of ${questions.length}`);
console.log(`largest top-hit distance gap: ${worst.toExponential(1)}`);
await pool.query('DROP TABLE policy_full');
await pool.end();
