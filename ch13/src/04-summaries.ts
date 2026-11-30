import { pool } from './db.ts';
import { type Options, turn } from './chat.ts';
import { append, createThread } from './conversation.ts';
import { setProfile } from './profile.ts';
import { probes, script } from './scenario.ts';

const small = 60; // estimated tokens: only the last turn or so fits
const off = { summary: false, profile: false, recall: false };
const strategies: Record<string, Options> = {
  'full history': { ...off, historyBudget: 10_000 },
  'trim only': { ...off, historyBudget: small },
  'trim + summary': { ...off, historyBudget: small, summary: true },
  'trim + profile': { ...off, historyBudget: small, profile: true },
  'trim + both': { ...off, historyBudget: small, summary: true,
    profile: true },
};
const runs = 3;
const samples: string[] = [];

// Best case for working memory: assume the model saved these facts.
await setProfile('CUST-1042', {
  contactPreference: 'phone',
  openIssues: ['Disputes £340 on INV-77810, booking PPH-20931'],
});

console.log('strategy         early  middle  end   input tokens');
for (const [name, options] of Object.entries(strategies)) {
  const right = { start: 0, middle: 0, end: 0 };
  let tokens = 0;
  for (let run = 0; run < runs; run++) {
    for (const probe of probes) {
      const id = await createThread('CUST-1042');
      await append(id, script);
      const r = await turn(id, probe.q, options);
      if (probe.pattern.test(r.text)) right[probe.where as 'end']++;
      if (run === 0 && probe === probes[0]) {
        samples.push(`${name}: ${r.text}`);
      }
      tokens += r.inputTokens;
    }
  }
  const n = (w: string) =>
    probes.filter((p) => p.where === w).length * runs;
  console.log(
    name.padEnd(16),
    `${right.start}/${n('start')}`.padEnd(6),
    `${right.middle}/${n('middle')}`.padEnd(7),
    `${right.end}/${n('end')}`.padEnd(5),
    Math.round(tokens / (probes.length * runs)),
  );
}
console.log(samples.join('\n'));
await pool.end();
