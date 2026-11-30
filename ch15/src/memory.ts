import { ModelRouterEmbeddingModel } from '@mastra/core/llm';
import type { MemoryConfig } from '@mastra/core/memory';
import { Memory } from '@mastra/memory';
import { PgVector, PostgresStore } from '@mastra/pg';
import { config } from './config.ts';
import { embedderModel } from './model.ts';

// One Postgres database holds the messages, the working memory and
// the vectors. Chapter 16 uses PostgresStore the same way.
export const storage = new PostgresStore({
  id: 'ch15-storage',
  connectionString: config.databaseUrl,
});
export const vector = new PgVector({
  id: 'ch15-vector',
  connectionString: config.databaseUrl,
});

// Same model and dimensions as Chapters 10 to 13.
const embedder = new ModelRouterEmbeddingModel(embedderModel);

// The options are the whole of the memory policy; the strategies in
// the experiments differ only in what is passed here.
export const createMemory = (options: MemoryConfig) =>
  new Memory({
    storage,
    vector,
    embedder,
    embeddingDimension: config.embeddingDimensions,
    options,
  });
