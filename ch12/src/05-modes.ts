import { pool } from './db.ts';
import { askWithTool } from './ask-tool.ts';
import { ask } from './rag.ts';

type Case = { q: string; answerable: boolean };
const cases: Case[] = [
  { q: 'Can I cancel for free the day before my hire starts?',
    answerable: true },
  { q: 'What does the waiver cost, and what deposit does a scissor ' +
      'lift need?', answerable: true },
  { q: 'My marquee goes twelve miles out. What is delivery, and can ' +
      'I cancel if rain is forecast?', answerable: true },
  { q: 'Thanks, that is all I needed.', answerable: false },
];

// Four runs of each mode per question: one run says little about a
// probabilistic component. `ok` = verified answer for an answerable
// question, or a refusal for the other.
const RUNS = 4;
const filters = { audience: 'public' } as const;
console.log('question                        mode  ok  searches');
for (const { q, answerable } of cases) {
  for (const mode of ['pre ', 'tool'] as const) {
    let ok = 0;
    let searches = 0;
    for (let i = 0; i < RUNS; i++) {
      const r = mode === 'pre '
        ? { ...(await ask(q, filters)), searches: 1 }
        : await askWithTool(q, filters);
      if ((r.answer.kind === 'answer') === answerable) ok++;
      searches += r.searches;
    }
    console.log(q.slice(0, 31).padEnd(31), mode, `${ok}/${RUNS}`,
      (searches / RUNS).toFixed(2).padStart(8));
  }
}
await pool.end();
