import { embed } from 'ai';
import { config } from './config.ts';
import { pool, toVectorLiteral } from './db.ts';
import { embeddingModel } from './model.ts';
import { assertModelMatches } from './model-check.ts';
import { type Access, visibleTo } from './access.ts';
import type { Filters } from './filters.ts';


export type Hit = {
  docId: string;
  heading: string;
  body: string;
  access: Access;
  score: number;
};

export async function search(
  question: string,
  filters: Filters,
  k = 3,
): Promise<Hit[]> {
  await assertModelMatches();
  const { embedding } = await embed({
    model: embeddingModel,
    value: question,
    dimensions: config.embeddingDimensions,
  });
  const asOf = filters.asOf ?? new Date().toISOString().slice(0, 10);
  const { rows } = await pool.query(
    `SELECT doc_id, heading, body, access,
            1 - (embedding <=> $1::halfvec) AS score
       FROM chunks
      WHERE access = ANY($2)
        AND effective_from <= $3::date
        AND (superseded_on IS NULL OR superseded_on > $3::date)
        AND ($4::text IS NULL OR depot = $4 OR depot IS NULL)
        AND ($5::text IS NULL OR doc_type = $5)
      ORDER BY embedding <=> $1::halfvec
      LIMIT $6`,
    [
      toVectorLiteral(embedding),
      visibleTo[filters.audience],
      asOf,
      filters.depot ?? null,
      filters.docType ?? null,
      k,
    ],
  );
  return rows.map((r) => ({
    docId: r.doc_id,
    heading: r.heading,
    body: r.body,
    access: r.access,
    score: Number(r.score),
  }));
}
