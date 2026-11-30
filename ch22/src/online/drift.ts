import { wilson } from '../../evals/stats.ts';

export interface Sample {
  identity: string;
  snapshot: string;
  right: number; // cases answered right
  cases: number;
}

// Compares a scheduled run with the accepted one for the same alias.
// The snapshot check is exact and fires first: it names the cause.
// The accuracy check is a tripwire, not a verdict: with few cases it
// fires only for a drop that sampling noise cannot explain.
export function driftReport(
  accepted: Sample,
  latest: Sample,
): string[] {
  const alerts: string[] = [];
  if (latest.snapshot !== accepted.snapshot) {
    alerts.push(
      `alias moved: ${accepted.snapshot} -> ${latest.snapshot}`,
    );
  } else if (latest.identity !== accepted.identity) {
    alerts.push('instructions or schema changed since acceptance');
  }
  const was = accepted.right / accepted.cases;
  const now = wilson(latest.right, latest.cases);
  if (now.high < was) {
    const got = `${latest.right}/${latest.cases}`;
    alerts.push(`accuracy ${got}, accepted ${was.toFixed(2)}`);
  }
  return alerts;
}
