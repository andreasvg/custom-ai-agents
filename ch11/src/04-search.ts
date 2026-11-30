import { pool } from './db.ts';
import type { Access } from './access.ts';
import { search } from './search.ts';

const asks: [string, Access][] = [
  ['Can counter staff refund a customer without asking?', 'staff'],
  ['Can counter staff refund a customer without asking?', 'public'],
  ['When do I get my deposit back?', 'public'],
];

for (const [q, audience] of asks) {
  console.log(`\n${audience}: ${q}`);
  for (const h of await search(q, { audience })) {
    const s = h.score.toFixed(3);
    console.log(`  ${s}  ${h.docId} / ${h.heading} [${h.access}]`);
  }
}
await pool.end();
