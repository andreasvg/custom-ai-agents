import { embed } from 'ai';
import { config } from './config.ts';
import { pool, toVectorLiteral } from './db.ts';
import { embeddingModel } from './model.ts';
import { assertModelMatches } from './model-check.ts';

export type Filters = {
  docType?: string;
  depot?: string;
  // Only sections in force on this date (YYYY-MM-DD).
  asOf?: string;
};

export type Hit = {
  docId: string;
  heading: string;
  score: number;
};

// Similarity is 1 minus cosine distance (the `<=>` operator).
// Every filter is a bound parameter, never string concatenation.
export async function search(
  question: string,
  k = 3,
  filters: Filters = {},
): Promise<Hit[]> {
  await assertModelMatches();
  const { embedding } = await embed({
    model: embeddingModel,
    value: question,
    dimensions: config.embeddingDimensions,
  });
  const { rows } = await pool.query(
    `SELECT doc_id, heading,
            1 - (embedding <=> $1::halfvec) AS score
       FROM policy_sections
      WHERE ($2::text IS NULL OR doc_type = $2)
        AND ($3::text IS NULL OR depot = $3 OR depot IS NULL)
        AND ($4::date IS NULL OR
             (effective_from <= $4::date AND
              (superseded_on IS NULL OR superseded_on > $4::date)))
      ORDER BY embedding <=> $1::halfvec
      LIMIT $5`,
    [
      toVectorLiteral(embedding),
      filters.docType ?? null,
      filters.depot ?? null,
      filters.asOf ?? null,
      k,
    ],
  );
  return rows.map((r) => ({
    docId: r.doc_id,
    heading: r.heading,
    score: Number(r.score),
  }));
}
