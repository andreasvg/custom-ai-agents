import { pool } from './db.ts';
import { ask } from './rag.ts';
import { questions } from './questions.ts';
import { missing } from './questions-missing.ts';

const staff = { audience: 'staff' } as const;
const count = (xs: boolean[]) => xs.filter(Boolean).length;

// Answerable: a verified answer is right, a refusal is a miss.
const answerable = questions.map((x) => x.q);
const results = [];
for (const q of answerable) results.push(await ask(q, staff));
const answered = results.map((r) => r.answer.kind === 'answer');
console.log(`answerable:   ${count(answered)}/${answerable.length}`,
  'answered');
for (const [i, r] of results.entries()) {
  if (r.answer.kind === 'refusal') {
    console.log(`  refused #${i + 1}: ${r.answer.reason}`);
  }
}

// Unanswerable: a refusal is right, an answer is a failure.
const gaps = [];
for (const q of missing) gaps.push(await ask(q, staff));
const refused = gaps.map((r) => r.answer.kind === 'refusal');
console.log(`unanswerable: ${count(refused)}/${missing.length}`,
  'refused');
for (const [i, r] of gaps.entries()) {
  if (r.answer.kind === 'answer') {
    console.log(`  answered: ${missing[i]}`);
    console.log(`    ${r.answer.text.slice(0, 120)}`);
  }
}
await pool.end();
