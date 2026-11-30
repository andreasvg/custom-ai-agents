import { deskAgent } from './agent.ts';
import { ask } from './ask.ts';
import { createMemory } from './memory.ts';
import { probes, script } from './scenario.ts';
import { seedThread } from './seed.ts';
import { strategies } from './strategies.ts';

const customer = 'CUST-1042';
// Best case for working memory, as in Chapter 13: assume the model
// had already saved these facts.
const profile = JSON.stringify({
  contactPreference: 'phone',
  openIssues: ['Disputes £340 on INV-77810, booking PPH-20931'],
});
const runs = 3;

console.log('strategy                     start  middle  end   input');
for (const [name, options] of Object.entries(strategies)) {
  const memory = createMemory(options);
  const agent = deskAgent(memory);
  const right = { start: 0, middle: 0, end: 0 };
  let tokens = 0;
  const missed: string[] = [];
  for (let run = 0; run < runs; run++) {
    for (const probe of probes) {
      const thread = await seedThread(memory, customer, script);
      if (options.workingMemory) {
        await memory.updateWorkingMemory({
          threadId: thread, resourceId: customer, workingMemory: profile,
        });
      }
      const r = await ask(agent, thread, customer, probe.q);
      if (probe.pattern.test(r.text)) right[probe.where as 'end']++;
      else missed.push(probe.q);
      tokens += r.inputTokens;
    }
  }
  await memory.settled();
  const n = (w: string) =>
    probes.filter((p) => p.where === w).length * runs;
  console.log(
    name.padEnd(28),
    `${right.start}/${n('start')}`.padEnd(6),
    `${right.middle}/${n('middle')}`.padEnd(7),
    `${right.end}/${n('end')}`.padEnd(5),
    Math.round(tokens / (probes.length * runs)),
  );
  for (const q of new Set(missed)) {
    const n = missed.filter((m) => m === q).length;
    console.log(`  missed ${n}x: ${q}`);
  }
}
process.exit(0);
