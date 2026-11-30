import { pool } from './db.ts';
import { ask } from './rag.ts';

const questions = [
  'Do you refund me if you cannot supply the kit?',
  'Does the waiver pay out if a generator is stolen?',
  'Do you hire out chainsaws?',
];

for (const q of questions) {
  const { answer, hits } = await ask(q, { audience: 'public' });
  console.log(`\nQ: ${q}`);
  console.log('shown:', hits.map((h) => h.id).join(', '));
  if (answer.kind === 'answer') {
    console.log('A:', answer.text);
    for (const c of answer.citations) {
      console.log(`   [${c.chunkId}] ${c.docId}: "${c.quote}"`);
    }
  } else {
    console.log('REFUSED:', answer.reason, answer.detail ?? '');
  }
}
await pool.end();
