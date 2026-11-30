import { pool } from './db.ts';
import { turn } from './chat.ts';
import { append, createThread } from './conversation.ts';
import { script } from './scenario.ts';

// Customer memory from 05-memory.ts is in the database; the thread
// is the dispute from the scenario, replayed into a new thread.
const thread = await createThread('CUST-1042');
await append(thread, script);
const r = await turn(thread, 'Which invoice is this? And can we ' +
  'collect the marquee at 5pm?', {
  historyBudget: 60,
  summary: true,
  profile: true,
  recall: true,
});

console.log('slot                       tokens  dropped');
for (const row of r.rows) {
  console.log(row.name.padEnd(26), String(row.tokens).padEnd(7),
    row.dropped);
}
console.log('messages dropped from history:', r.dropped);
console.log('input tokens reported:', r.inputTokens);
console.log(r.text);
await pool.end();
