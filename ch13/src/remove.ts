import { pool } from './db.ts';

// Delete documents whose source file has gone. The chunks go with
// them (ON DELETE CASCADE). An empty listing is refused: a failed
// mount looks exactly like "every file was deleted".
export async function removeMissing(
  present: string[],
  root: string,
): Promise<string[]> {
  if (present.length === 0) {
    throw new Error(`refusing to delete everything under ${root}`);
  }
  const prefix = root.endsWith('/') ? root : `${root}/`;
  const { rows } = await pool.query(
    `DELETE FROM documents
      WHERE starts_with(source_path, $1) AND NOT source_path = ANY($2)
      RETURNING doc_id`,
    [prefix, present],
  );
  return rows.map((r) => r.doc_id);
}
