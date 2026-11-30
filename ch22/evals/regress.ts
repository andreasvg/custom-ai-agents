import { readFileSync } from 'node:fs';
import { costMicroUsd } from '../src/cost.ts';
import { loadDataset } from './dataset.ts';
import { decide } from './decide.ts';
import { pair } from './paired.ts';
import { score } from './score.ts';
import type { ResultsFile } from './types.ts';

// Usage: node evals/regress.ts baseline.json candidate.json
// Decides whether a candidate model may replace the baseline.
const load = (p: string) =>
  JSON.parse(readFileSync(p, 'utf8')) as ResultsFile;
const [base, cand] = [load(process.argv[2]!), load(process.argv[3]!)];
const { cases } = loadDataset();

const side = (f: ResultsFile) => ({
  metrics: score(f.records, cases),
  dataset: f.datasetHash,
  instructions: f.instructionsHash,
});
const [b, c] = [side(base), side(cand)];
const p = pair(base.records, cand.records, cases);
const cost = (f: ResultsFile) =>
  costMicroUsd(f.modelsSeen[0]!, f.inputTokens, f.outputTokens) / 1e6;
const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

function show(
  name: string,
  f: ResultsFile,
  m: typeof b.metrics,
  r: typeof p.base,
) {
  const { low, high } = r.interval;
  console.log(name.padEnd(9), f.modelsSeen[0]);
  console.log(
    `  right ${r.right}/${cases.length} (${pct(low)}-${pct(high)}),`,
    `bad-auto ${m.badAuto.count}/${m.badAuto.of},`,
    `abstain recall ${pct(m.abstain.recall)},`,
    `$${cost(f).toFixed(4)}`,
  );
}
show('baseline', base, b.metrics, p.base);
show('candidate', cand, c.metrics, p.cand);
console.log(
  `regressed ${p.regressed.length}, fixed ${p.fixed.length},`,
  `sign test p = ${p.p.toFixed(2)}`,
);
for (const x of p.regressed) console.log('  lost :', x.id, x.tags.join());
for (const x of p.fixed) console.log('  fixed:', x.id, x.tags.join());

const fails = decide(b, c, p.regressed);
console.log(
  fails.length
    ? `BLOCKED:\n- ${fails.join('\n- ')}`
    : 'PASS: candidate may go to shadow',
);
process.exit(fails.length ? 1 : 0);
