import { fileURLToPath } from 'node:url';
import { pool } from './db.ts';
import { runOnce, withBoss } from './run.ts';

const root = fileURLToPath(new URL('../data/policies/', import.meta.url));

await withBoss(async (boss) => {
  await runOnce(boss, root);
  const { rows } = await pool.query(
    `SELECT (SELECT count(*) FROM documents) AS documents,
            count(*) AS chunks,
            count(*) FILTER (WHERE access = 'staff') AS staff_chunks
       FROM chunks`,
  );
  console.log(rows[0]);
});
