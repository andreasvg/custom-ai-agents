import { cacheModel, PgResponseStore } from './ai/cache.ts';
import { classifyEnquiry } from './ai/classify.ts';
import { pool } from './db.ts';
import { mockProvider } from './mock.ts';
import { reset } from './harness.ts';
import { startBoss } from './queue.ts';

const boss = await startBoss('api'); // creates the schema, nothing more
await reset();
const { model, state } = mockProvider({ latencyMs: 50 });
const cached = cacheModel(model, new PgResponseStore(pool));

// The bookings system, as a function we can change between calls.
let known = false;
const directory = {
  hasBooking: () => known,
  hasInvoice: () => false,
};
const ask = async (label: string, text: string) => {
  const r = await classifyEnquiry(text, { model: cached, directory });
  console.log(
    label.padEnd(26),
    `model calls: ${state.calls}`,
    `hits: ${cached.cacheStats.hits}`,
    `-> ${r.status === 'classified' ? r.status : r.reason}`,
  );
};

const text =
  'Subject: Charge on PPH-20931\n\nI dispute the £120 charge.';
await ask('first time', text);
await ask('extra whitespace', `  ${text.replace(/ /g, '  ')}\n\n`);
await ask('one word changed', text.replace('£120', '£130'));
known = true; // the booking is now in the system of record
await ask('same text, booking added', text);

await boss.stop({ graceful: true });
await pool.end();
