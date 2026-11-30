import type { Case } from './dataset.ts';
import { auroc, mean, wilson } from './stats.ts';
import type { RunRecord } from './types.ts';

const hit = (r: RunRecord, c: Case) => r.category === c.category;

export function score(records: RunRecord[], cases: Case[]) {
  const byId = new Map(cases.map((c) => [c.id, c]));
  const rows = records.map((r) => ({ r, c: byId.get(r.caseId)! }));
  const caseIds = [...new Set(records.map((r) => r.caseId))];
  const runs = [...new Set(records.map((r) => r.run))].sort();

  // Accuracy of each repeated run over the whole set.
  const perRun = runs.map((run) => {
    const rs = rows.filter((x) => x.r.run === run);
    return rs.filter((x) => hit(x.r, x.c)).length / rs.length;
  });

  // Per-case stability: right every time, wrong every time, or flaky.
  let stableRight = 0;
  let stableWrong = 0;
  let majorityRight = 0;
  for (const id of caseIds) {
    const own = rows.filter((x) => x.c.id === id);
    const right = own.filter((x) => hit(x.r, x.c)).length;
    if (right === own.length) stableRight++;
    else if (right === 0) stableWrong++;
    if (right > own.length / 2) majorityRight++;
  }

  // Pooled confusion matrix; "none" means no classification came back.
  const confusion: Record<string, Record<string, number>> = {};
  for (const { r, c } of rows) {
    const row = (confusion[c.category] ??= {});
    const col = r.category ?? 'none';
    row[col] = (row[col] ?? 0) + 1;
  }

  // Abstain decisions. The positive class is "needs a person".
  const abstained = (r: RunRecord) => r.status === 'needs_person';
  const tp = rows.filter((x) => abstained(x.r) && x.c.abstain).length;
  const fp = rows.filter((x) => abstained(x.r) && !x.c.abstain).length;
  const fn = rows.filter((x) => !abstained(x.r) && x.c.abstain).length;

  // The costly error: sent on automatically, but wrong or needed a person.
  const auto = rows.filter((x) => !abstained(x.r));
  const badAuto = auto.filter((x) => !hit(x.r, x.c) || x.c.abstain);

  const withClass = rows.filter((x) => x.r.category !== undefined);
  const urgencyOk = withClass.filter((x) => x.r.urgency === x.c.urgency);

  // Does self-reported confidence separate right from wrong?
  const scored = withClass.filter((x) => x.r.confidence !== undefined);
  const conf = (ok: boolean) =>
    scored.filter((x) => hit(x.r, x.c) === ok).map((x) => x.r.confidence!);

  return {
    cases: caseIds.length,
    runs: runs.length,
    perRun: { mean: mean(perRun), min: Math.min(...perRun), max: Math.max(...perRun) },
    caseLevel: {
      stableRight,
      stableWrong,
      flaky: caseIds.length - stableRight - stableWrong,
      majorityRight,
      interval: wilson(majorityRight, caseIds.length),
    },
    confusion,
    abstain: {
      precision: tp / (tp + fp),
      recall: tp / (tp + fn),
      tp,
      fp,
      fn,
    },
    badAuto: { count: badAuto.length, of: auto.length },
    urgencyAccuracy: urgencyOk.length / withClass.length,
    confidence: {
      meanRight: mean(conf(true)),
      meanWrong: mean(conf(false)),
      auroc: auroc(
        scored.map((x) => x.r.confidence!),
        scored.map((x) => hit(x.r, x.c)),
      ),
    },
  };
}
export type Metrics = ReturnType<typeof score>;

// What would a stricter confidence threshold buy? For each threshold,
// how many case-runs would still go out automatically, and how many of
// those would be wrong or should have gone to a person.
export function sweep(
  records: RunRecord[],
  cases: Case[],
  thresholds: number[],
) {
  const byId = new Map(cases.map((c) => [c.id, c]));
  const auto = records.filter((r) => r.status === 'classified');
  return thresholds.map((t) => {
    const kept = auto.filter((r) => r.confidence! >= t);
    const bad = kept.filter((r) => {
      const c = byId.get(r.caseId)!;
      return !hit(r, c) || c.abstain;
    });
    return { t, kept: kept.length, bad: bad.length };
  });
}
