import type { QueryResult } from './run-sql.ts';

const norm = (v: unknown) => String(v).trim().toLowerCase();

// Whole numbers must agree exactly. Others may differ by rounding:
// an answer given to one decimal place still matches.
const same = (a: unknown, b: unknown) =>
  typeof a === 'number' && typeof b === 'number'
    ? Number.isInteger(a) && Number.isInteger(b)
      ? a === b : Math.abs(a - b) <= 0.05
    : norm(a) === norm(b);

const order = (a: unknown, b: unknown) =>
  typeof a === 'number' && typeof b === 'number'
    ? a - b : norm(a).localeCompare(norm(b));

// Execution match: the same values as the reference, whatever the
// column names or order. Extra columns are allowed; a missing one is not.
export function matches(
  want: QueryResult, got: QueryResult, ordered = false,
): boolean {
  if (want.rows.length !== got.rows.length) return false;
  const col = (r: QueryResult, i: number) => {
    const xs = r.rows.map((row) => row[i]);
    return ordered ? xs : xs.sort(order);
  };
  const taken = new Set<number>();
  return want.columns.every((_, i) => {
    const w = col(want, i);
    const j = got.columns.findIndex((_, k) => !taken.has(k) &&
      col(got, k).every((v, r) => same(v, w[r])));
    if (j >= 0) taken.add(j);
    return j >= 0;
  });
}
