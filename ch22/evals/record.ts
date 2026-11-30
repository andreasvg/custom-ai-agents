import { readFileSync } from 'node:fs';
import { pool } from '../src/db.ts';
import { driftReport } from '../src/online/drift.ts';
import type { Sample } from '../src/online/drift.ts';
import { loadDataset } from './dataset.ts';
import { score } from './score.ts';
import type { ResultsFile } from './types.ts';

// Usage: node evals/record.ts results/sentinel.json
// Stores a scheduled run, then compares it with the accepted run for
// the same alias. The first run stored for an alias is the accepted one.
const path = process.argv[2]!;
const file: ResultsFile = JSON.parse(readFileSync(path, 'utf8'));
const m = score(file.records, loadDataset().cases);
const now: Sample = {
  identity: file.identity,
  snapshot: file.modelsSeen.join(),
  right: m.caseLevel.majorityRight,
  cases: m.cases,
};

const { rows } = await pool.query(
  `SELECT identity, snapshot, right_cases AS right, cases
     FROM eval_runs WHERE series = $1 ORDER BY id LIMIT 1`,
  [file.requestedModel],
);
await pool.query(
  `INSERT INTO eval_runs
     (series, identity, snapshot, dataset, right_cases, cases)
   VALUES ($1, $2, $3, $4, $5, $6)`,
  [
    file.requestedModel, now.identity, now.snapshot,
    file.datasetHash, now.right, now.cases,
  ],
);
const alerts = rows[0] ? driftReport(rows[0], now) : [];
const was = rows[0];
console.log(
  was
    ? `${now.right}/${now.cases} against ${was.right}/${was.cases}`
    : 'stored as the accepted run',
);
for (const a of alerts) console.log('DRIFT:', a);
await pool.end();
process.exitCode = alerts.length ? 1 : 0;
