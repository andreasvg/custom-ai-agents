import { readFileSync } from 'node:fs';
import { instructions } from '../src/instructions.ts';
import { sha } from './cache.ts';
import { loadDataset } from './dataset.ts';
import { checkGate } from './gate.ts';
import type { Thresholds } from './gate.ts';
import { score } from './score.ts';
import type { ResultsFile } from './types.ts';

// Usage: node evals/gate-cli.ts results/<file>.json
const file: ResultsFile = JSON.parse(readFileSync(process.argv[2]!, 'utf8'));
const thresholds: Thresholds = JSON.parse(
  readFileSync(new URL('./thresholds.json', import.meta.url), 'utf8'),
);
const dataset = loadDataset();
const fails = checkGate(file, score(file.records, dataset.cases), thresholds, {
  datasetHash: dataset.hash,
  instructionsHash: sha(instructions).slice(0, 12),
});
if (fails.length > 0) {
  console.error(`Eval gate failed:\n- ${fails.join('\n- ')}`);
  process.exit(1);
}
console.log('Eval gate passed');
