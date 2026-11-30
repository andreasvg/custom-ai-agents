import { analystPool } from './db.ts';

// Describe what the analyst role can see, as the model will read it.
// Introspecting through that role means the prompt can never mention
// an object the role cannot query.
const sql = `
  SELECT c.relname AS tbl, obj_description(c.oid, 'pg_class') AS tcomment,
         a.attname AS col, format_type(a.atttypid, a.atttypmod) AS type,
         col_description(c.oid, a.attnum) AS ccomment
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  JOIN pg_attribute a ON a.attrelid = c.oid
  WHERE n.nspname = 'analytics' AND c.relkind = 'v'
    AND a.attnum > 0 AND NOT a.attisdropped
  ORDER BY c.relname, a.attnum`;

export type Detail = 'names' | 'documented';

export async function describeSchema(detail: Detail): Promise<string[]> {
  const { rows } = await analystPool.query(sql);
  const tables = new Map<string, string[]>();
  for (const r of rows) {
    const note = detail === 'documented' && r.ccomment
      ? ` -- ${r.ccomment}` : '';
    const col = `  ${r.col} ${r.type},${note}`;
    const head = detail === 'documented' && r.tcomment
      ? `-- ${r.tcomment}\n` : '';
    const lines = tables.get(r.tbl) ?? [head + `${r.tbl} (`];
    lines.push(col);
    tables.set(r.tbl, lines);
  }
  return [...tables.values()].map((l) => l.join('\n') + '\n)');
}
