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
  port: Number(process.env.PORT ?? 3000),
  // Limits for one streamed reply, in milliseconds.
  firstChunkMs: Number(process.env.FIRST_CHUNK_MS ?? 15_000),
  chunkMs: Number(process.env.CHUNK_MS ?? 10_000),
  totalMs: Number(process.env.TOTAL_MS ?? 60_000),
  // Estimated tokens of history to send with each request.
  historyBudget: Number(process.env.HISTORY_BUDGET ?? 3_000),
};
