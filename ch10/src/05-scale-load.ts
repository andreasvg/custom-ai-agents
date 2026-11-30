import { pool, toVectorLiteral } from './db.ts';
import { perturb } from './synthetic.ts';

// A synthetic table for index experiments: 20,000 vectors made by
// adding noise to our real embeddings. It is a stand-in for a
// knowledge base big enough for indexes to matter, not real data.
const ROWS = 20_000;

const { rows } = await pool.query(
  'SELECT embedding::text AS e FROM policy_sections',
);
const bases: number[][] = rows.map((r) => JSON.parse(r.e));

await pool.query('DROP TABLE IF EXISTS scale_test');
await pool.query(`CREATE TABLE scale_test (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  depot text NOT NULL,
  embedding halfvec(1536) NOT NULL)`);

for (let start = 0; start < ROWS; start += 500) {
  const params: string[] = [];
  const marks: string[] = [];
  for (let i = 0; i < 500; i++) {
    const base = bases[Math.floor(Math.random() * bases.length)];
    // One row in ten belongs to Harrogate; the rest to Leeds.
    params.push(Math.random() < 0.1 ? 'Harrogate' : 'Leeds');
    params.push(toVectorLiteral(perturb(base)));
    marks.push(`($${2 * i + 1}, $${2 * i + 2}::halfvec)`);
  }
  await pool.query(
    `INSERT INTO scale_test (depot, embedding) VALUES ${marks.join(',')}`,
    params,
  );
}
await pool.query('ANALYZE scale_test');
console.log(`Loaded ${ROWS} rows into scale_test.`);
await pool.end();
