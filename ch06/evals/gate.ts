import type { Metrics } from './score.ts';
import type { ResultsFile } from './types.ts';

export interface Thresholds {
  pinnedModel: string;
  minWorstRunAccuracy: number;
  minCaseIntervalLow: number;
  minAbstainRecall: number;
  maxBadAutoRate: number;
  maxFlakyCases: number;
  maxInputTokens: number;
}

// Returns the reasons to block the change; empty means it may pass.
// The first group checks that the run is evidence about what we ship.
// The second group checks the numbers.
export function checkGate(
  file: ResultsFile,
  m: Metrics,
  t: Thresholds,
  current: { datasetHash: string; instructionsHash: string },
): string[] {
  const fails: string[] = [];
  const need = (ok: boolean, why: string) => ok || fails.push(why);

  need(file.datasetHash === current.datasetHash, 'dataset has changed');
  need(
    file.instructionsHash === current.instructionsHash,
    'results are for different instructions than we ship',
  );
  need(
    file.modelsSeen.length === 1 && file.modelsSeen[0] === t.pinnedModel,
    `model snapshot ${file.modelsSeen} is not ${t.pinnedModel}`,
  );

  const bad = m.badAuto.count / m.badAuto.of;
  const { perRun, caseLevel, abstain } = m;
  need(perRun.min >= t.minWorstRunAccuracy, `worst run ${perRun.min}`);
  need(caseLevel.interval.low >= t.minCaseIntervalLow, 'interval low');
  need(abstain.recall >= t.minAbstainRecall, `recall ${abstain.recall}`);
  need(bad <= t.maxBadAutoRate, `bad automatic routes ${bad}`);
  need(caseLevel.flaky <= t.maxFlakyCases, `${caseLevel.flaky} flaky`);
  need(file.inputTokens <= t.maxInputTokens, 'input tokens over budget');
  return fails;
}
