import { readFileSync } from 'node:fs';

// Read and validate configuration once, at start-up.
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return value;
}

export const config = {
  openaiApiKey: required('OPENAI_API_KEY'),
  // What production runs, and the model we are thinking of moving to.
  chatModel: process.env.CHAT_MODEL ?? 'gpt-5.4-mini',
  candidateModel: process.env.CANDIDATE_MODEL ?? 'gpt-5.4-nano',
  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS ?? 30_000),
  databaseUrl: () => {
    const file = process.env.DB_PASSWORD_FILE ?? 'secrets/db_password.txt';
    const password = encodeURIComponent(readFileSync(file, 'utf8').trim());
    const port = process.env.DB_PORT ?? '5422';
    return `postgres://pickle:${password}@127.0.0.1:${port}/pickle`;
  },
};
