import { deskAgent } from './agent.ts';
import { ask } from './ask.ts';
import { createMemory, storage } from './memory.ts';
import { profileSchema } from './profile.ts';
import { script } from './scenario.ts';
import { seedThread } from './seed.ts';

const memory = createMemory({
  lastMessages: 4,
  semanticRecall: { topK: 2, messageRange: 1, scope: 'thread' },
  workingMemory: { enabled: true, schema: profileSchema },
});
const customer = 'CUST-INSPECT';
const thread = await seedThread(memory, customer, script);
const r = await ask(deskAgent(memory), thread, customer,
  'Which invoice is this dispute about?');
console.log('model steps:', r.steps, 'input tokens:', r.inputTokens);
await memory.settled();

const { rows } = await storage.pool.query(
  `SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = ANY($1)`,
  [['mastra_threads', 'mastra_messages', 'mastra_resources',
    'memory_messages']]);
const names = rows.map((r: { table_name: string }) => r.table_name);
console.log(names.sort().join(', '));

const count = async (sql: string) =>
  (await storage.pool.query(sql)).rows[0].n;
console.log('stored messages:', await count(
  `SELECT count(*) n FROM mastra_messages WHERE "resourceId" =
   '${customer}'`));
console.log('embedded rows:  ', await count(
  `SELECT count(*) n FROM memory_messages
    WHERE metadata->>'resource_id' = '${customer}'`));

const one = await storage.pool.query(
  `SELECT metadata FROM memory_messages
    WHERE metadata->>'resource_id' = $1 ORDER BY id LIMIT 1`,
  [customer]);
console.log('one vector row, metadata:', one.rows[0].metadata);

const wm = await storage.pool.query(
  `SELECT "workingMemory" FROM mastra_resources WHERE id = $1`,
  [customer]);
console.log('working memory:', wm.rows[0]?.workingMemory ?? '(none)');
process.exit(0);
