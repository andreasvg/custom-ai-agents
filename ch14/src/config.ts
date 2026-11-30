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
  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS ?? 30_000),
};
