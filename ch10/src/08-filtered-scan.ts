import { pool, toVectorLiteral } from './db.ts';
import { perturb } from './synthetic.ts';

// Requires scale_test and its HNSW index (05-scale-load, 06-index).
const client = await pool.connect();
const { rows } = await client.query(
  'SELECT embedding::text AS e FROM policy_sections',
);
const queries = Array.from({ length: 50 }, () =>
  toVectorLiteral(
    perturb(JSON.parse(rows[Math.floor(Math.random() * rows.length)].e)),
  ),
);

// One row in ten is a Harrogate row. The index knows nothing about
// `depot`, so the filter is applied to what the scan returns.
const sql = `SELECT id FROM scale_test WHERE depot = 'Harrogate'
              ORDER BY embedding <=> $1::halfvec LIMIT 10`;

async function run(label: string) {
  let total = 0;
  let short = 0;
  for (const q of queries) {
    const n = (await client.query(sql, [q])).rowCount ?? 0;
    total += n;
    if (n < 10) short++;
  }
  console.log(`${label.padEnd(22)} avg rows ${(total / 50).toFixed(1)}`,
    ` queries under 10 rows: ${short} of 50`);
}

await run('iterative_scan off');
for (const mode of ['relaxed_order', 'strict_order']) {
  await client.query(`SET hnsw.iterative_scan = ${mode}`);
  await run(`iterative_scan ${mode}`);
}
client.release();
await pool.end();
