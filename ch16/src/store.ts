import { PostgresStore } from '@mastra/pg';

// Port 5416 is this chapter's Postgres (see compose.yaml).
export const store = new PostgresStore({
  id: 'ch16',
  connectionString:
    process.env.DATABASE_URL ??
    'postgres://pickle:pickle@127.0.0.1:5416/pickle',
});
