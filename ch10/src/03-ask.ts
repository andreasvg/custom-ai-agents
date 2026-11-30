import { pool } from './db.ts';
import { search } from './search.ts';

const questions = [
  'Can I cancel a marquee booking at short notice?',
  'Do I need a licence to drive a scissor lift?',
  'When do I get my deposit back?',
  'Is theft covered by the damage waiver?',
];

for (const q of questions) {
  console.log(`\n${q}`);
  for (const hit of await search(q)) {
    const score = hit.score.toFixed(3);
    console.log(`  ${score}  ${hit.docId} / ${hit.heading}`);
  }
}
await pool.end();
