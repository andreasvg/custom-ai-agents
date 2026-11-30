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

// Appended for this chapter: two connections with different powers,
// and the limits that bound what generated SQL may cost.
export const db = {
  // Owner: seeding and reference checks only. The model never sees it.
  ownerUrl:
    process.env.OWNER_DATABASE_URL ??
    'postgres://pickle:pickle@127.0.0.1:5424/pickle',
  // Read-only analyst role (schema.sql). Everything model-driven uses it.
  analystUrl:
    process.env.ANALYST_DATABASE_URL ??
    'postgres://analyst_ro:analyst@127.0.0.1:5424/pickle',
  maxRows: 50,
  statementTimeoutMs: 3_000,
  maxCellChars: 200,
};

// The desk's clock is fixed (Chapter 7), so every run sees one world.
export const today = '2026-12-07';
