import { embed } from 'ai';
import { config } from './config.ts';
import { pool, toVectorLiteral } from './db.ts';
import { embeddingModel } from './model.ts';
import { assertModelMatches } from './model-check.ts';
import type { Access } from './access.ts';
import { filterSql } from './filter-sql.ts';
import type { Filters } from './filters.ts';

// `id` is the chunk's primary key: citations refer to it.
export type Hit = {
  id: number;
  docId: string;
  heading: string;
  body: string;
  access: Access;
  score: number;
};

export function toHit(r: any, score = Number(r.score)): Hit {
  return {
    id: Number(r.id),
    docId: r.doc_id,
    heading: r.heading,
    body: r.body,
    access: r.access,
    score,
  };
}

// Vector search, as in Chapters 10 and 11.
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
  const f = filterSql(filters, 3);
  const { rows } = await pool.query(
    `SELECT id, doc_id, heading, body, access,
            1 - (embedding <=> $1::halfvec) AS score
       FROM chunks
      WHERE ${f.sql}
      ORDER BY embedding <=> $1::halfvec
      LIMIT $2`,
    [toVectorLiteral(embedding), k, ...f.params],
  );
  return rows.map((r) => toHit(r));
}
