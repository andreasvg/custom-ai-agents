import { appendFileSync, writeFileSync } from 'node:fs';
import { runAgent as runCh08 } from '../../../ch08/src/compare/agent.ts';
import { runAgent as runMastra } from './agent.ts';
import { cases, enquiry } from './cases.ts';

// Usage: node --env-file=../.env src/compare/run.ts <reps> <out> [ids]
// The Chapter 8 agent is imported from its own project, unchanged.
const reps = Number(process.argv[2] ?? 1);
const out = process.argv[3] ?? 'results/runs.jsonl';
const only = process.argv[4]?.split(',');
writeFileSync(out, '');

const approaches = { ch08: runCh08, mastra: runMastra };
const ids = Object.keys(cases).filter((id) => !only || only.includes(id));

for (let rep = 1; rep <= reps; rep++) {
  for (const id of ids) {
    const email = enquiry(id);
    // Alternate the order so neither approach always goes first.
    const order = Object.entries(approaches);
    if (rep % 2 === 0) order.reverse();
    for (const [approach, run] of order) {
      const started = performance.now();
      const outcome = await run(email).catch((error) => ({
        kind: 'none' as const,
        text: `ERROR ${String(error)}`,
        modelCalls: 0,
        toolCalls: 0,
        tokens: 0,
      }));
      const ms = Math.round(performance.now() - started);
      const row = { approach, id, rep, ms, ...outcome };
      appendFileSync(out, JSON.stringify(row) + '\n');
      console.log(rep, approach.padEnd(8), id.padEnd(16), ms);
    }
  }
}
