import { pool } from './db.ts';
import { filterSql } from './filter-sql.ts';
import type { Filters } from './filters.ts';
import { type Hit, toHit } from './search.ts';

// A question is not a search expression. `plainto_tsquery` would
// require every word to match, so one extra word returns nothing.
// We OR the words instead; Postgres drops stop words ("the", "if")
// itself, and ranking sorts out which chunks match most words.
export function orQuery(question: string): string {
  const words = question.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return [...new Set(words)].join(' | ');
}

export async function textSearch(
  question: string,
  filters: Filters,
  k = 3,
): Promise<Hit[]> {
  const f = filterSql(filters, 3);
  const { rows } = await pool.query(
    `SELECT id, doc_id, heading, body, access,
            ts_rank(tsv, q) AS score
       FROM chunks, to_tsquery('english', $1) AS q
      WHERE tsv @@ q AND ${f.sql}
      ORDER BY score DESC, id
      LIMIT $2`,
    [orQuery(question), k, ...f.params],
  );
  return rows.map((r) => toHit(r));
}
