// Read and validate configuration once, at start-up.
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return value;
}

const provider = process.env.MODEL_PROVIDER ?? 'openai';
if (provider !== 'openai' && provider !== 'ollama') {
  throw new Error(`Unknown MODEL_PROVIDER "${provider}"`);
}

export const config = {
  provider,
  // Only the hosted profile needs a key.
  openaiApiKey: provider === 'openai' ? required('OPENAI_API_KEY') : '',
  chatModel:
    process.env.CHAT_MODEL ??
    (provider === 'ollama' ? 'qwen2.5:1.5b' : 'gpt-5.4-mini'),
  ollamaUrl: process.env.OLLAMA_URL ?? 'http://127.0.0.1:7300/v1',
  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS ?? 60_000),
};
