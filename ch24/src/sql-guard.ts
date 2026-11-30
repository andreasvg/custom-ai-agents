import { loadModule, parseSync } from 'libpg-query';
import { refuse, type Json } from './sql-rules.ts';

export type Verdict = { ok: true } | { ok: false; reason: string };
const no = (reason: string): Verdict => ({ ok: false, reason });

// Visit every syntax-tree node: `visit(kind, node)` for each object
// stored under a key, such as RangeVar or FuncCall.
function walk(node: unknown, visit: (kind: string, n: Json) => void) {
  if (Array.isArray(node)) {
    for (const n of node) walk(n, visit);
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        visit(k, v as Json);
      }
      walk(v, visit);
    }
  }
}

// Layer 2: read the statement the way Postgres will, then apply the
// rules in sql-rules.ts to every node.
export async function checkSql(sql: string): Promise<Verdict> {
  if (sql.length > 4000) return no('Statement is too long.');
  await loadModule();
  let tree;
  try {
    tree = parseSync(sql);
  } catch (e) {
    return no(`Syntax error: ${(e as Error).message}`);
  }
  const stmts = tree.stmts ?? [];
  if (stmts.length !== 1) return no('Send exactly one statement.');
  const root = stmts[0]!.stmt as Json;
  if (!('SelectStmt' in root)) return no('Only SELECT is allowed.');

  const ctes = new Set<string>();
  walk(root, (k, n) => {
    if (k === 'CommonTableExpr') ctes.add(String(n.ctename));
  });
  let verdict: Verdict = { ok: true };
  walk(root, (k, n) => {
    const reason = verdict.ok ? refuse(k, n, ctes) : undefined;
    if (reason) verdict = no(reason);
  });
  return verdict;
}
