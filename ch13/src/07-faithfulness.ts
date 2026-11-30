import { pool } from './db.ts';
import { judge } from './faithful.ts';
import { ask } from './rag.ts';
import { questions as base } from './questions.ts';
import { hardQuestions } from './questions-hard.ts';

const filters = { audience: 'staff' } as const;

// Claims that sound like policy, and are in no document we hold.
const invented = [
  'Delivery is free for sites within ten miles of any depot.',
  'Repeat customers receive a 10 per cent discount on every booking.',
  'Hire can be extended by phone at no extra charge.',
  'Customers with a trade account never pay a deposit.',
  'Collection can be arranged on Sundays at no extra cost.',
];
// A changed figure: the answer now disagrees with its own source.
const swapNumber = (t: string) =>
  /\d+/.test(t) ? t.replace(/\d+/, (n) => String(Number(n) + 7)) : null;

const tally = { n: 0, flagged: 0, added: 0, addedHit: 0, swap: 0,
  swapHit: 0 };
for (const [i, { q }] of [...base, ...hardQuestions].entries()) {
  const r = await ask(q, filters);
  if (r.answer.kind !== 'answer') continue;
  const cited = new Set(r.answer.citations.map((c) => c.chunkId));
  const passages = r.hits.filter((h) => cited.has(h.id))
    .map((h) => `${h.heading}\n${h.body}`);
  const text = r.answer.text;
  tally.n++;

  const own = await judge(text, passages);
  if (!own.faithful) {
    tally.flagged++;
    console.log(`FLAGGED original [${i}] ${q}\n  ${own.unsupported}`);
  }
  tally.added++;
  const plus = `${text} ${invented[i % invented.length]}`;
  if (!(await judge(plus, passages)).faithful) tally.addedHit++;

  const swapped = swapNumber(text);
  if (swapped) {
    tally.swap++;
    if (!(await judge(swapped, passages)).faithful) tally.swapHit++;
  }
}
console.log(tally);
await pool.end();
