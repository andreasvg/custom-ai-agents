import { fileURLToPath } from 'node:url';
import { pool } from './db.ts';
import type { Answer } from './verify.ts';

// Documents the operations team controls. Anything ingested from
// elsewhere (an inbox, a crawl, an upload) is not authoritative.
export const policyRoot = fileURLToPath(
  new URL('../data/policies/', import.meta.url),
);

// Cited documents that did not come from the trusted folder. An
// answer that rests on one of these goes to a person.
export async function untrusted(answer: Answer): Promise<string[]> {
  if (answer.kind !== 'answer') return [];
  const ids = [...new Set(answer.citations.map((c) => c.docId))];
  const { rows } = await pool.query(
    `SELECT doc_id FROM documents
      WHERE doc_id = ANY($1) AND NOT starts_with(source_path, $2)`,
    [ids, policyRoot],
  );
  return rows.map((r) => r.doc_id);
}
