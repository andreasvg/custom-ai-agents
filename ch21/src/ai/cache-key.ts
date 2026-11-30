import { createHash } from 'node:crypto';

// Two emails that differ only in spacing must share a key. Anything
// that changes meaning (case, digits, words) must not.
export const normalise = (text: string) =>
  text.normalize('NFC').replace(/\s+/g, ' ').trim();

function normalisePrompt(prompt: any[]) {
  return prompt.map((m) => ({
    role: m.role,
    content:
      typeof m.content === 'string'
        ? normalise(m.content)
        : m.content.map((p: any) =>
            p.type === 'text' ? { ...p, text: normalise(p.text) } : p,
          ),
  }));
}

// The key holds everything that shapes the reply: the model's exact
// id, the prompt (instructions included), the schema and the limits.
export function cacheKey(modelId: string, params: any): string {
  return createHash('sha256')
    .update(
      JSON.stringify({
        modelId,
        prompt: normalisePrompt(params.prompt),
        responseFormat: params.responseFormat,
        temperature: params.temperature,
        maxOutputTokens: params.maxOutputTokens,
        providerOptions: params.providerOptions,
      }),
    )
    .digest('hex');
}
