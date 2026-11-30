import { pool } from './db.ts';
import { search, type Filters } from './search.ts';

async function show(label: string, q: string, f: Filters = {}) {
  console.log(`\n${label}: ${q}`);
  for (const h of await search(q, 3, f)) {
    console.log(`  ${h.score.toFixed(3)}  ${h.docId} / ${h.heading}`);
  }
}

// A near-tie between a current and a superseded document.
const when = 'When do I get my deposit back?';
await show('no filter', when);
await show('in force today', when, { asOf: '2026-11-30' });

// A depot-specific section only appears for its own depot.
const bank = 'Can I pay the deposit by bank transfer?';
await show('Sheffield', bank, { depot: 'Sheffield' });
await show('York', bank, { depot: 'York' });

// Restrict by document type when the question is about one topic.
const gen = 'Who pays if a generator is damaged?';
await show('no filter', gen);
await show('doc type = damage', gen, { docType: 'damage' });
await pool.end();
