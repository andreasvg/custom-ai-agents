import { pool } from './db.ts';
import { embedText } from './embed-text.ts';

// The resource id is in the WHERE clause: one customer's notes are
// never candidates for another's question.
export async function recall(
  resourceId: string,
  query: string,
  k = 3,
  minScore = 0.3,
) {
  const { rows } = await pool.query(
    `SELECT id, note, 1 - (embedding <=> $2::halfvec) AS score
       FROM memories WHERE resource_id = $1
      ORDER BY embedding <=> $2::halfvec LIMIT $3`,
    [resourceId, await embedText(query), k],
  );
  return rows.filter((r) => Number(r.score) >= minScore) as
    { id: number; note: string; score: number }[];
}
