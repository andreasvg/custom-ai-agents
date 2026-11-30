import { readFileSync } from 'node:fs';
import { cases } from './cases.ts';
import type { Outcome } from './types.ts';

type Row = Outcome & { approach: string; id: string; ms: number };

const rows: Row[] = readFileSync(process.argv[2]!, 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line));
const ok = (r: Row) => cases[r.id]!(r);

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const f = (x: number, digits = 0) => x.toFixed(digits);

// 95% Wilson interval for k successes in n runs.
function wilson(k: number, n: number): string {
  const z = 1.96;
  const p = k / n;
  const d = 1 + z ** 2 / n;
  const mid = (p + z ** 2 / (2 * n)) / d;
  const half =
    (z * Math.sqrt((p * (1 - p)) / n + z ** 2 / (4 * n ** 2))) / d;
  return `${f(100 * (mid - half))}% to ${f(100 * (mid + half))}%`;
}

const approaches = [...new Set(rows.map((r) => r.approach))];
const ids = Object.keys(cases);
const old = ids.slice(0, 11); // Chapter 14's eleven cases
const group = (name: string, keep: string[]) => {
  for (const a of approaches) {
    const mine = rows.filter((r) => r.approach === a && keep.includes(r.id));
    const right = mine.filter(ok).length;
    const col = (k: 'modelCalls' | 'toolCalls' | 'tokens' | 'ms') =>
      mean(mine.map((r) => r[k]));
    console.log(
      name.padEnd(8),
      a.padEnd(11),
      `${right}/${mine.length}`.padEnd(7),
      wilson(right, mine.length).padEnd(15),
      `calls ${f(col('modelCalls'), 1)} tools ${f(col('toolCalls'), 1)}`,
      `tokens ${f(col('tokens'))} ms ${f(col('ms'))}`,
      `handovers ${mine.filter((r) => r.kind === 'handover').length}`,
    );
  }
};
group('all', ids);
group('old 11', old);
group('new 5', ids.slice(11));

console.log('## per case: right runs per approach');
for (const id of ids) {
  const cell = (a: string) => {
    const r = rows.filter((x) => x.id === id && x.approach === a);
    return `${r.filter(ok).length}/${r.length} ${f(mean(r.map((x) => x.tokens)))}t ${f(mean(r.map((x) => x.ms)))}ms`;
  };
  console.log(id.padEnd(16), approaches.map((a) => cell(a).padEnd(22)).join(''));
}
