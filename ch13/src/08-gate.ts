import { pool } from './db.ts';
import { gate } from './faithful.ts';
import { ask } from './rag.ts';

// The question from Chapter 12 whose verified answers sometimes
// carried a claim that nothing cited.
const q = 'Does the waiver pay out if a generator is stolen?';
const outcomes: Record<string, number> = {};
for (let run = 0; run < 8; run++) {
  const r = await ask(q, { audience: 'staff' });
  const checked = await gate(r);
  const label = checked.kind === 'answer'
    ? (r.answer.kind === 'answer' ? 'answered' : '?')
    : `refused: ${checked.reason}`;
  outcomes[label] = (outcomes[label] ?? 0) + 1;
  if (checked.kind === 'refusal' && checked.reason === 'unfaithful') {
    console.log('unsupported:', checked.detail);
    if (r.answer.kind === 'answer') console.log('  ', r.answer.text);
  }
}
console.log(outcomes);
await pool.end();
