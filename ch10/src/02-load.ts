import { embedMany } from 'ai';
import { config } from './config.ts';
import { pool, toVectorLiteral } from './db.ts';
import { embeddingModel } from './model.ts';
import { loadPolicySections } from './policies.ts';

const sections = await loadPolicySections();

// Embed the heading with the body: the heading carries context
// that the body alone may lack ("Deposits at Sheffield").
const { embeddings, usage } = await embedMany({
  model: embeddingModel,
  values: sections.map((s) => `${s.heading}\n${s.body}`),
  dimensions: config.embeddingDimensions,
});

await pool.query('TRUNCATE policy_sections');
for (const [i, s] of sections.entries()) {
  await pool.query(
    `INSERT INTO policy_sections
       (doc_id, doc_type, heading, body, depot, effective_from,
        superseded_on, embedding_model, embedding)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::halfvec)`,
    [
      s.docId, s.docType, s.heading, s.body, s.depot,
      s.effectiveFrom, s.supersededOn,
      config.embeddingModel, toVectorLiteral(embeddings[i]),
    ],
  );
}
console.log(`Stored ${sections.length} sections, ${usage.tokens} tokens`);
await pool.end();
