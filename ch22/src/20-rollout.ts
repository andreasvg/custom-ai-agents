import { loadDataset } from '../evals/dataset.ts';
import { pool } from './db.ts';
import { recordCorrection } from './online/feedback.ts';
import { triage } from './online/triage.ts';

// Replays the golden enquiries as if they were live messages: two
// passes with different message ids, 25% canary, shadow on the rest.
const rollout = { canaryPercent: 25, shadow: true };
const { cases } = loadDataset();
const pending: Promise<void>[] = [];

for (const pass of [1, 2]) {
  for (const c of cases) {
    const id = `replay-${pass}-${c.id}`;
    const { served, shadowDone } = await triage(id, c.text, rollout);
    pending.push(shadowDone);
    // A simulated operator who re-routes every wrong automatic answer.
    if (served.status === 'classified') {
      if (served.classification.category !== c.category) {
        await recordCorrection(pool, id, c.category);
      }
    }
  }
}
await Promise.all(pending);
console.log(`replayed ${cases.length * 2} messages`);
await pool.end();
