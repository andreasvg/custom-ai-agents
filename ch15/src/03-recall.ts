import { deskAgent } from './agent.ts';
import { ask } from './ask.ts';
import { createMemory } from './memory.ts';
import { profileSchema } from './profile.ts';
import { script, standing } from './scenario.ts';
import { seedThread } from './seed.ts';

const question = 'Please book a scissor lift for 15 December, ' +
  'collected as usual. Which depot is that?';
const runs = 5;
const tag = Date.now().toString(36); // new customers on every run

// A fresh customer per run, so that earlier answers cannot be recalled.
async function leeds(recall: boolean) {
  const memory = createMemory({
    lastMessages: 20,
    semanticRecall: recall
      ? { topK: 3, messageRange: 1, scope: 'resource' }
      : false,
  });
  let hits = 0;
  for (let run = 0; run < runs; run++) {
    const customer = `CUST-RECALL-${tag}-${recall}-${run}`;
    await seedThread(memory, customer, standing);
    await seedThread(memory, customer, script);
    const thread = await seedThread(memory, customer, []);
    if (recall && run === 0) {
      // What recall would add to the prompt, before the model answers.
      const found = await memory.recall({
        threadId: thread,
        resourceId: customer,
        vectorSearchString: question,
        threadConfig: {
          semanticRecall: { topK: 3, messageRange: 0, scope: 'resource' },
        },
      });
      for (const m of found.messages) {
        const part = m.content.parts[0];
        console.log(' ', m.role, '|',
          part?.type === 'text' ? part.text.slice(0, 60) : part?.type);
      }
    }
    const r = await ask(deskAgent(memory), thread, customer, question);
    if (/Leeds/.test(r.text)) hits++;
  }
  console.log(`semantic recall ${recall ? 'on ' : 'off'}: ` +
    `names Leeds in ${hits}/${runs}`);
}
await leeds(false);
await leeds(true);

// Does the model save a stated preference to working memory?
const wm = createMemory({
  lastMessages: 20,
  workingMemory: { enabled: true, schema: profileSchema },
});
let saved = 0;
for (let run = 0; run < runs; run++) {
  const customer = `CUST-WM-${tag}-${run}`;
  const thread = await seedThread(wm, customer, []);
  await ask(deskAgent(wm), thread, customer,
    'From now on please phone me rather than email. I am Sam Ellis.');
  await wm.settled();
  const text = await wm.getWorkingMemory({
    threadId: thread, resourceId: customer });
  const p = profileSchema.safeParse(JSON.parse(text ?? '{}'));
  if (p.success && p.data.contactPreference === 'phone') saved++;
  if (run === 0) console.log('stored:', text);
}
console.log(`working memory: preference saved in ${saved}/${runs} runs`);
process.exit(0);
