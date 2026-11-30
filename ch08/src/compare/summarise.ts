import { readFileSync } from 'node:fs';
import { cases } from './cases.ts';
import type { Outcome } from './types.ts';

type Row = Outcome & { approach: string; id: string; ms: number };

// Later files replace earlier rows for the same case.
const files = process.argv.slice(2);
let rows: Row[] = [];
for (const file of files) {
  const next: Row[] = readFileSync(file, 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
  const replaced = new Set(next.map((r) => r.id));
  rows = rows.filter((r) => !replaced.has(r.id)).concat(next);
}
const ok = (r: Row) => cases[r.id]!(r);

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const sd = (xs: number[]) =>
  Math.sqrt(mean(xs.map((x) => (x - mean(xs)) ** 2)));
const pct = (xs: number[], p: number) =>
  [...xs].sort((a, b) => a - b)[Math.ceil(xs.length * p) - 1]!;
const f = (x: number, digits = 0) => x.toFixed(digits);

for (const approach of ['workflow', 'agent']) {
  const mine = rows.filter((r) => r.approach === approach);
  const ids = [...new Set(mine.map((r) => r.id))];
  const perCase = ids.map((id) => mine.filter((r) => r.id === id));
  const names = (cs: Row[][]) => cs.map((c) => c[0]!.id).join(', ') || '-';
  const flaky = perCase.filter((c) => c.some(ok) && !c.every(ok));
  const never = perCase.filter((c) => !c.some(ok));
  console.log(`## ${approach}: ${mine.filter(ok).length} of ${mine.length}`);
  console.log('flaky:', names(flaky), '| never right:', names(never));
  const col = (k: 'toolCalls' | 'modelCalls' | 'tokens' | 'ms') =>
    mine.map((r) => r[k]);
  console.log(
    `model calls ${f(mean(col('modelCalls')), 1)}`,
    `| tool calls ${f(mean(col('toolCalls')), 1)}`,
    `| tokens ${f(mean(col('tokens')))} sd ${f(sd(col('tokens')))}`,
    `max ${Math.max(...col('tokens'))}`,
  );
  console.log(
    `latency ms: mean ${f(mean(col('ms')))} p50 ${pct(col('ms'), 0.5)}`,
    `p90 ${pct(col('ms'), 0.9)} max ${Math.max(...col('ms'))}`,
    `sd ${f(sd(col('ms')))}`,
  );
}
console.log('## per case: right runs of 10, mean tokens, mean ms');
for (const id of Object.keys(cases)) {
  const cell = (a: string) => {
    const r = rows.filter((x) => x.id === id && x.approach === a);
    const right = `${r.filter(ok).length}/${r.length}`;
    return `${right} ${f(mean(r.map((x) => x.tokens)))}t`.padEnd(11) +
      `${f(mean(r.map((x) => x.ms)))}ms`;
  };
  console.log(id.padEnd(16), 'wf', cell('workflow').padEnd(17), 'ag', cell('agent'));
}
