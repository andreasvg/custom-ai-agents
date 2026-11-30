import { writeFileSync } from 'node:fs';
import { analyse } from './analyse.ts';
import { matches } from './compare.ts';
import { analystPool } from './db.ts';
import { gold } from './gold.ts';
import { runReadOnly } from './run-sql.ts';
import type { Detail } from './schema-context.ts';

const N = Number(process.env.RUNS ?? 3);
const variants: Detail[] = ['names', 'documented'];

const want = new Map(await Promise.all(
  gold.filter((g) => g.sql)
    .map(async (g) => [g.id, await runReadOnly(g.sql!)] as const)));

type Row = { variant: Detail; id: string; verdict: string; steps: number;
  tokens: number; rejected: number; sql?: string };
const jobs = variants.flatMap((variant) =>
  gold.flatMap((g) => Array.from({ length: N }, () => ({ variant, g }))));
const rows: Row[] = [];

async function worker() {
  for (let job = jobs.pop(); job; job = jobs.pop()) {
    const { variant, g } = job;
    const a = await analyse(g.q, { detail: variant });
    const last = a.executed.at(-1);
    const right = !!last && !!g.sql &&
      matches(want.get(g.id)!, last.result, 'ordered' in g && g.ordered);
    let verdict: string;
    if (!g.sql) verdict = a.kind === 'refusal' && a.reason === 'declined'
      ? 'declined' : 'ANSWERED';
    else if (a.kind === 'answer') verdict = right ? 'correct' : 'WRONG';
    else verdict = right ? `refused-${a.reason}` : 'failed';
    rows.push({ variant, id: g.id, verdict, steps: a.steps,
      tokens: a.tokens, rejected: a.rejected.length, sql: last?.sql });
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
writeFileSync(process.env.OUT ?? 'eval.json', JSON.stringify(rows));

for (const variant of variants) {
  const mine = rows.filter((r) => r.variant === variant);
  const count = (f: (r: Row) => boolean) => mine.filter(f).length;
  const answerable = mine.filter((r) => !r.id.startsWith('no-'));
  const correct = answerable.filter((r) => r.verdict === 'correct');
  const declined = mine.filter((r) => r.id.startsWith('no-'));
  console.log(`\n${variant}: ${mine.length} runs`);
  console.log(`  correct      ${correct.length}/${answerable.length}`);
  console.log(`  wrong served ${count((r) => r.verdict === 'WRONG')}`);
  console.log(`  refused      ${count((r) => r.verdict.startsWith('refused'))}`);
  console.log(`  failed       ${count((r) => r.verdict === 'failed')}`);
  console.log(`  unanswerable ${declined.filter((r) =>
    r.verdict === 'declined').length}/${declined.length} declined`);
  console.log(`  mean steps   ${(mine.reduce((s, r) => s + r.steps, 0) /
    mine.length).toFixed(1)}; rejected ${mine.reduce(
    (s, r) => s + r.rejected, 0)}; tokens ${mine.reduce(
    (s, r) => s + r.tokens, 0)}`);
  const misses = new Map<string, string[]>();
  for (const r of mine) if (!['correct', 'declined'].includes(r.verdict)) {
    misses.set(r.id, [...(misses.get(r.id) ?? []), r.verdict]);
  }
  for (const [id, v] of misses) console.log(`    ${id}: ${v.join(', ')}`);
}
await analystPool.end();
