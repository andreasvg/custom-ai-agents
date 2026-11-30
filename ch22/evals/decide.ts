import type { Metrics } from './score.ts';

export const tolerance = {
  badAutoRate: 0.03, // extra bad automatic routes we accept
  protectedTag: 'adversarial', // cases that must never regress
};

interface Lost {
  id: string;
  tags: string[];
}

// Returns the reasons to block the candidate; empty means it may go
// on to shadow. Only the model may differ between the two runs.
export function decide(
  base: { metrics: Metrics; dataset: string; instructions: string },
  cand: { metrics: Metrics; dataset: string; instructions: string },
  regressed: Lost[],
): string[] {
  const fails: string[] = [];
  const need = (ok: boolean, why: string) => ok || fails.push(why);
  need(base.dataset === cand.dataset, 'runs used different data');
  need(
    base.instructions === cand.instructions,
    'instructions differ: not a model-only change',
  );
  for (const c of regressed) {
    need(
      !c.tags.includes(tolerance.protectedTag),
      `protected case regressed: ${c.id}`,
    );
  }
  const rate = (m: Metrics) => m.badAuto.count / m.badAuto.of;
  need(
    rate(cand.metrics) <= rate(base.metrics) + tolerance.badAutoRate,
    `bad automatic routes ${rate(cand.metrics).toFixed(3)}`,
  );
  return fails;
}
