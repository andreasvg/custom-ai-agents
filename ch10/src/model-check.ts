import { config } from './config.ts';
import { pool } from './db.ts';

// Vectors from different models are not comparable, so refuse to
// search a table that was embedded with a different model.
let checked = false;
export async function assertModelMatches(): Promise<void> {
  if (checked) return;
  const { rows } = await pool.query(
    `SELECT DISTINCT embedding_model FROM policy_sections`,
  );
  const models = rows.map((r) => r.embedding_model);
  if (models.some((m) => m !== config.embeddingModel)) {
    throw new Error(
      `Table holds ${models.join(', ')}; configured model is ` +
        `${config.embeddingModel}. Re-embed before searching.`,
    );
  }
  checked = true;
}
