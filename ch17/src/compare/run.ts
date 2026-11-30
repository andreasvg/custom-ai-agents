import { appendFileSync, writeFileSync } from 'node:fs';
import { cases, enquiry } from './cases.ts';
import { runSingle } from './single.ts';
import { runDirect, runSupervisor } from './multi.ts';

// Usage: node --env-file=../.env src/compare/run.ts <reps> <out> [ids]
const reps = Number(process.argv[2] ?? 1);
const out = process.argv[3] ?? 'results/runs.jsonl';
const only = process.argv[4]?.split(',');
writeFileSync(out, '');

const approaches = {
  single: runSingle,
  supervisor: runSupervisor,
  direct: runDirect,
};
const ids = Object.keys(cases).filter((id) => !only || only.includes(id));

for (let rep = 1; rep <= reps; rep++) {
  for (const id of ids) {
    const email = enquiry(id);
    // Rotate the order so no approach always goes first.
    const order = Object.entries(approaches);
    for (let i = 0; i < rep % order.length; i++) order.push(order.shift()!);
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
      console.log(rep, approach.padEnd(10), id.padEnd(16), ms);
    }
  }
}
