// Read and validate configuration once, at start-up.
// Failing here is better than failing on the first customer request.

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return value;
}

export const config = {
  openaiApiKey: required('OPENAI_API_KEY'),
  chatModel: process.env.CHAT_MODEL ?? 'gpt-5.4-mini',
  embeddingModel:
    process.env.EMBEDDING_MODEL ?? 'text-embedding-3-small',
  embeddingDimensions: Number(process.env.EMBEDDING_DIMENSIONS ?? 1536),
  databaseUrl:
    process.env.DATABASE_URL ??
    'postgres://pickle:pickle@127.0.0.1:5413/pickle',
  // Which chunking strategy ingestion uses (see chunk.ts).
  chunker: process.env.CHUNKER ?? 'section',
  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS ?? 30_000),
};
