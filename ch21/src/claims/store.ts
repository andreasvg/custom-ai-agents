import { PostgresStore } from '@mastra/pg';
import { config } from '../config.ts';

// Mastra's snapshots live in the same Postgres as the queue and the
// messages: one database to back up, three kinds of table.
export const store = new PostgresStore({
  id: 'ch20',
  connectionString: config.databaseUrl(),
});
