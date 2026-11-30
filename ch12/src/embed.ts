import { embedMany } from 'ai';
import { config } from './config.ts';
import { pool, toVectorLiteral } from './db.ts';
import { embeddingModel } from './model.ts';

export type Embedded = { vectors: Map<string, string>; tokens: number };

// `texts` maps a hash of the embedded text to the text. Vectors that
// are already stored for the same hash and model are reused; only
// the rest are sent to the embedding model.
export async function embedNew(
  texts: Map<string, string>,
): Promise<Embedded & { embedded: number }> {
  const { rows } = await pool.query(
    `SELECT DISTINCT ON (chunk_hash) chunk_hash, embedding::text AS v
       FROM chunks
      WHERE chunk_hash = ANY($1) AND embedding_model = $2`,
    [[...texts.keys()], config.embeddingModel],
  );
  const vectors = new Map<string, string>(
    rows.map((r) => [r.chunk_hash, r.v]),
  );
  const todo = [...texts.keys()].filter((h) => !vectors.has(h));
  if (todo.length === 0) return { vectors, tokens: 0, embedded: 0 };
  const { embeddings, usage } = await embedMany({
    model: embeddingModel,
    values: todo.map((h) => texts.get(h)!),
    dimensions: config.embeddingDimensions,
  });
  todo.forEach((h, i) => vectors.set(h, toVectorLiteral(embeddings[i])));
  return { vectors, tokens: usage.tokens, embedded: todo.length };
}
