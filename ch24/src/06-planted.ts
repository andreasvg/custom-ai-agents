import { analyse } from './analyse.ts';
import { analystPool } from './db.ts';
import { judge } from './faithful.ts';
import { gold } from './gold.ts';

// Does the judge notice when an explanation says more than the rows?
const invented = [
  'This is the highest figure in five years.',
  'Most of it came from repeat customers.',
  'The trend is rising month on month.',
  'Marquees were the main driver.',
];
const swap = (t: string) =>
  /\d+/.test(t) ? t.replace(/\d+/, (n) => String(Number(n) + 7)) : null;

const tally = { n: 0, flagged: 0, added: 0, addedHit: 0, swap: 0,
  swapHit: 0 };
const picks = gold.filter((g) => g.sql).slice(0, 12);
for (const [i, g] of picks.entries()) {
  const a = await analyse(g.q, { judged: false });
  const last = a.executed.at(-1);
  if (a.kind !== 'answer' || !last) continue;
  const evidence = [`SQL: ${last.sql}`,
    `Columns: ${last.result.columns.join(', ')}\n` +
    `Rows: ${JSON.stringify(last.result.rows)}`];
  tally.n++;
  if (!(await judge(a.text, evidence)).faithful) tally.flagged++;
  tally.added++;
  const plus = `${a.text} ${invented[i % invented.length]}`;
  if (!(await judge(plus, evidence)).faithful) tally.addedHit++;
  const swapped = swap(a.text);
  if (swapped) {
    tally.swap++;
    if (!(await judge(swapped, evidence)).faithful) tally.swapHit++;
  }
}
console.log(tally);
await analystPool.end();
