import { analyse } from './analyse.ts';
import { analystPool } from './db.ts';

const question = process.argv[2] ??
  'Which depot took the most hire revenue in 2026?';
const a = await analyse(question);
console.log(`Question: ${question}`);
if (a.kind === 'answer') {
  console.log(`SQL:      ${a.sql}`);
  console.log(`Rows:     ${JSON.stringify(a.result.rows.slice(0, 4))}`);
  console.log(`Answer:   ${a.text}`);
} else {
  console.log(`Refused:  ${a.reason} ${a.detail ?? ''}`);
}
console.log(`Steps: ${a.steps}; rejected: ${JSON.stringify(a.rejected)}`);
await analystPool.end();
