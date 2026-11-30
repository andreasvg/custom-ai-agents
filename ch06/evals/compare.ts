import { readFileSync } from 'node:fs';

// Usage: node evals/compare.ts before.json after.json
// Lists cases whose category hit-rate moved, which is where a change
// helped or hurt. Averages hide a fix that breaks something else.
const load = (path: string) =>
  JSON.parse(readFileSync(path, 'utf8')) as ResultsFile;
import { loadDataset } from './dataset.ts';
import type { ResultsFile } from './types.ts';

const [before, after] = [load(process.argv[2]!), load(process.argv[3]!)];
const labels = new Map(loadDataset().cases.map((c) => [c.id, c]));

function rates(file: ResultsFile) {
  const out = new Map<string, number[]>();
  for (const r of file.records) {
    const hit = r.category === labels.get(r.caseId)!.category ? 1 : 0;
    out.set(r.caseId, [...(out.get(r.caseId) ?? []), hit]);
  }
  return new Map(
    [...out].map(([id, hits]) => [id, hits.reduce((a, b) => a + b, 0) / hits.length]),
  );
}
const [a, b] = [rates(before), rates(after)];
for (const [id, was] of a) {
  const now = b.get(id);
  if (now !== undefined && now !== was) {
    console.log(id.padEnd(26), `${was.toFixed(1)} -> ${now.toFixed(1)}`);
  }
}
