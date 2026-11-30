import { pool, toVectorLiteral } from './db.ts';
import { perturb } from './synthetic.ts';

const client = await pool.connect();
await client.query('DROP INDEX IF EXISTS scale_test_hnsw');

const { rows } = await client.query(
  'SELECT embedding::text AS e FROM policy_sections',
);
const queries = Array.from({ length: 50 }, () =>
  toVectorLiteral(
    perturb(JSON.parse(rows[Math.floor(Math.random() * rows.length)].e)),
  ),
);

const sql = `SELECT id FROM scale_test
              ORDER BY embedding <=> $1::halfvec LIMIT 10`;

async function run(label: string, truth?: number[][]) {
  const found: number[][] = [];
  const start = performance.now();
  for (const q of queries) {
    const res = await client.query(sql, [q]);
    found.push(res.rows.map((r) => Number(r.id)));
  }
  const ms = (performance.now() - start) / queries.length;
  let recall = 1;
  if (truth) {
    const hits = found.map(
      (ids, i) => ids.filter((id) => truth[i].includes(id)).length,
    );
    recall = hits.reduce((a, b) => a + b, 0) / (10 * queries.length);
  }
  console.log(`${label.padEnd(18)} ${ms.toFixed(1).padStart(6)} ms`,
    `  recall@10 ${recall.toFixed(2)}`);
  return found;
}

// 1. No index: an exact scan. This is the ground truth.
const exact = await run('exact scan');

// 2. Build an HNSW index (pgvector's defaults: m = 16,
//    ef_construction = 64).
let t = performance.now();
await client.query(`CREATE INDEX scale_test_hnsw ON scale_test
  USING hnsw (embedding halfvec_cosine_ops)`);
const secs = ((performance.now() - t) / 1000).toFixed(1);
const size = await client.query(
  `SELECT pg_size_pretty(pg_relation_size('scale_test_hnsw')) AS s,
          pg_size_pretty(pg_table_size('scale_test')) AS t`,
);
console.log(`index built in ${secs}s; index ${size.rows[0].s},`,
  `table ${size.rows[0].t}`);

// 3. Query through the index at different hnsw.ef_search values.
for (const ef of [10, 40, 100, 200]) {
  await client.query(`SET hnsw.ef_search = ${ef}`);
  await run(`hnsw ef_search=${ef}`, exact);
}
client.release();
await pool.end();
