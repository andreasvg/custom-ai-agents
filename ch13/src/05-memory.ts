import { pool } from './db.ts';
import { type Options, turn } from './chat.ts';
import { append, createThread, type Message } from './conversation.ts';
import { getProfile, setProfile } from './profile.ts';
import { recall } from './recall.ts';
import { distil, remember } from './semantic.ts';
import { script } from './scenario.ts';

const customer = 'CUST-1042';
await pool.query('DELETE FROM memories WHERE resource_id = $1',
  [customer]);
await setProfile(customer, {});

// Two finished conversations. Only the first holds a lasting fact.
const standing: Message[] = [
  { role: 'user', content: 'We always collect from the Leeds depot ' +
    'ourselves, never delivery, because our van is on site.' },
  { role: 'assistant', content: 'Noted: collection from Leeds.' },
  { role: 'user', content: 'Collections must be before 4pm, when ' +
    'the site gate closes.' },
  { role: 'assistant', content: 'Understood.' },
];
for (const [i, convo] of [standing, script].entries()) {
  const notes = await distil(convo);
  console.log(`conversation ${i + 1} -> ${notes.length} notes`);
  for (const n of notes) console.log('  -', n);
  await remember(customer, notes);
}

const question = 'Please book a scissor lift for 15 December, ' +
  'collected as usual. Which depot is that?';
console.log('recalled:', (await recall(customer, question))
  .map((n) => `${n.note} (${Number(n.score).toFixed(2)})`));

const off = { historyBudget: 500, summary: false, profile: false };
for (const useRecall of [false, true]) {
  const options: Options = { ...off, recall: useRecall };
  let hits = 0;
  for (let run = 0; run < 5; run++) {
    const thread = await createThread(customer);
    const r = await turn(thread, question, options);
    if (/Leeds/.test(r.text)) hits++;
  }
  console.log(`semantic recall ${useRecall ? 'on ' : 'off'}: ` +
    `names Leeds in ${hits}/5`);
}

// Does the model save a stated preference to working memory?
let saved = 0;
for (let run = 0; run < 5; run++) {
  await setProfile(customer, {});
  const thread = await createThread(customer);
  await turn(thread,
    'From now on please phone me rather than email. I am Sam Ellis.',
    { ...off, recall: false, profile: true });
  const p = await getProfile(customer);
  if (p.contactPreference === 'phone') saved++;
}
console.log(`working memory: preference saved in ${saved}/5 runs`);
await pool.end();
