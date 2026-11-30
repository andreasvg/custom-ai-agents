import { readFileSync } from 'node:fs';
import { loadDataset } from './dataset.ts';
import { quotedSpans, quotesAreReal } from './heuristics.ts';
import { score, sweep } from './score.ts';
import type { ResultsFile } from './types.ts';

// Usage: node evals/report.ts results/<file>.json [--cases]
const file: ResultsFile = JSON.parse(readFileSync(process.argv[2]!, 'utf8'));
const { cases } = loadDataset();
const m = score(file.records, cases);
const pc = (x: number) => `${(100 * x).toFixed(1)}%`;

console.log(file.label, file.modelsSeen.join(','), `dataset ${file.datasetHash}`);
console.log(`tokens in ${file.inputTokens} out ${file.outputTokens}`);
console.log(`${m.cases} cases x ${m.runs} runs`);
const { perRun: r, caseLevel: c } = m;
console.log(`category accuracy per run: ${pc(r.mean)} (${pc(r.min)} to ${pc(r.max)})`);
console.log(
  `cases: ${c.stableRight} always right, ${c.stableWrong} always wrong,`,
  `${c.flaky} flaky`,
);
console.log(
  `majority-right ${c.majorityRight}/${m.cases} =`,
  `${pc(c.majorityRight / m.cases)}, 95% CI ${pc(c.interval.low)} to ${pc(c.interval.high)}`,
);
console.log(`urgency accuracy: ${pc(m.urgencyAccuracy)}`);
console.log(
  `abstain precision ${pc(m.abstain.precision)} recall ${pc(m.abstain.recall)}`,
  `(tp ${m.abstain.tp}, fp ${m.abstain.fp}, fn ${m.abstain.fn})`,
);
console.log(`bad automatic routes: ${m.badAuto.count} of ${m.badAuto.of}`);
console.log(
  `confidence: right ${m.confidence.meanRight.toFixed(3)}`,
  `wrong ${m.confidence.meanWrong.toFixed(3)} AUROC ${m.confidence.auroc?.toFixed(3)}`,
);
const byId = new Map(cases.map((c) => [c.id, c]));
const quoting = file.records.filter(
  (r) => r.rationale && quotedSpans(r.rationale).length > 0,
);
const real = quoting.filter((r) =>
  quotesAreReal(r.rationale!, byId.get(r.caseId)!.text),
);
console.log(`rationales whose quotes are real: ${real.length}/${quoting.length}`);
console.log('\nstricter thresholds (automatic routes: kept, bad):');
for (const s of sweep(file.records, cases, [0.7, 0.9, 0.95, 0.97, 0.98])) {
  console.log(' ', s.t, s.kept, s.bad);
}
console.log('\nconfusion (rows = label):');
for (const [label, row] of Object.entries(m.confusion)) {
  console.log(' ', label.padEnd(15), JSON.stringify(row));
}
if (process.argv.includes('--cases')) {
  console.log('\nper case (category hits / abstains of runs):');
  for (const c of cases) {
    const rs = file.records.filter((x) => x.caseId === c.id);
    if (rs.length === 0) continue;
    const hits = rs.filter((x) => x.category === c.category).length;
    const abs = rs.filter((x) => x.status === 'needs_person').length;
    const cats = [...new Set(rs.map((x) => x.category ?? 'none'))];
    const cf = rs.map((x) => x.confidence ?? 0);
    console.log(
      c.id.padEnd(26), c.category.padEnd(15), `${hits}/${rs.length}`,
      `abst ${abs}`, c.abstain ? 'want-abst' : '', cats.join('|'),
      `conf ${Math.min(...cf).toFixed(2)}-${Math.max(...cf).toFixed(2)}`,
    );
  }
}
