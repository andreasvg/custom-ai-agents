// The policy: what a generated statement may contain. Anything not
// named here is refused, so a new Postgres feature starts out banned.
const relations = new Set([
  'customers', 'equipment_types', 'bookings', 'damage_charges',
]);
const functions = new Set([
  'count', 'sum', 'avg', 'min', 'max', 'round', 'abs', 'ceil', 'floor',
  'date_trunc', 'date_part', 'extract', 'to_char', 'age', 'lower',
  'upper', 'length', 'string_agg', 'array_agg', 'row_number', 'rank',
  'dense_rank', 'lag', 'lead', 'ntile', 'percentile_cont',
]);
const sensitive = new Set(['email', 'phone']);

export type Json = { [key: string]: unknown };
const names = (parts: unknown): string[] =>
  (parts as { String?: { sval: string } }[])
    .flatMap((p) => (p.String ? [p.String.sval] : []));

// One rule per kind of syntax-tree node. Returns a reason to refuse,
// worded so that the model can act on it, or undefined to allow.
export function refuse(
  kind: string, node: Json, ctes: Set<string>,
): string | undefined {
  if (kind.endsWith('Stmt') && kind !== 'SelectStmt') {
    return `${kind} is not allowed; only SELECT.`;
  }
  switch (kind) {
    case 'SelectStmt':
      return node.intoClause || node.lockingClause
        ? 'SELECT INTO and locking clauses are not allowed.' : undefined;
    case 'RangeVar': {
      const rel = String(node.relname);
      const home = node.schemaname ?? 'analytics';
      const known = relations.has(rel) || ctes.has(rel);
      return home === 'analytics' && known
        ? undefined : `Table ${home}.${rel} is not available.`;
    }
    case 'RangeFunction':
      return 'Functions in FROM are not allowed.';
    case 'FuncCall': {
      const parts = names(node.funcname);
      const plain = parts.length === 1 || parts[0] === 'pg_catalog';
      return plain && functions.has(parts.at(-1)!)
        ? undefined : `Function ${parts.join('.')} is not allowed.`;
    }
    case 'SQLValueFunction':
      return 'current_date and similar are not allowed; use the date ' +
        'in your instructions.';
    case 'ColumnRef': {
      const hit = names(node.fields).find((n) => sensitive.has(n));
      return hit ? `Column ${hit} is not available.` : undefined;
    }
  }
}
