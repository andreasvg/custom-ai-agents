import type { Case } from './dataset.ts';
import { wilson } from './stats.ts';
import type { RunRecord } from './types.ts';

// Exact two-sided sign test: if the two systems were equally good,
// each case that only one of them gets right is a fair coin toss.
export function signTest(onlyA: number, onlyB: number): number {
  const n = onlyA + onlyB;
  if (n === 0) return 1;
  const k = Math.min(onlyA, onlyB);
  let tail = 0;
  let term = 0.5 ** n; // P(X = 0)
  for (let i = 0; i <= k; i++) {
    tail += term;
    term = (term * (n - i)) / (i + 1);
  }
  return Math.min(1, 2 * tail);
}

// A case counts as right when most of its repeated runs are right.
function majorityRight(records: RunRecord[], cases: Case[]) {
  const label = new Map(cases.map((c) => [c.id, c.category]));
  const tally = new Map<string, [number, number]>();
  for (const r of records) {
    const t = tally.get(r.caseId) ?? [0, 0];
    t[0] += r.category === label.get(r.caseId) ? 1 : 0;
    t[1] += 1;
    tally.set(r.caseId, t);
  }
  return new Map(
    [...tally].map(([id, [ok, n]]) => [id, ok > n / 2] as const),
  );
}

export function pair(
  base: RunRecord[],
  cand: RunRecord[],
  cases: Case[],
) {
  const a = majorityRight(base, cases);
  const b = majorityRight(cand, cases);
  const regressed = cases.filter((c) => a.get(c.id) && !b.get(c.id));
  const fixed = cases.filter((c) => !a.get(c.id) && b.get(c.id));
  const n = cases.length;
  const hits = (m: Map<string, boolean>) =>
    [...m.values()].filter(Boolean).length;
  return {
    base: { right: hits(a), interval: wilson(hits(a), n) },
    cand: { right: hits(b), interval: wilson(hits(b), n) },
    regressed,
    fixed,
    p: signTest(regressed.length, fixed.length),
  };
}
