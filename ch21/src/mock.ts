import { APICallError } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';
import { setTimeout as sleep } from 'node:timers/promises';

const usage = {
  inputTokens: { total: 400, noCache: 400, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 80, text: 80, reasoning: 0 },
};

// Just enough of a classifier to exercise the pipeline: it reads the
// references from the prompt and picks a category from a keyword.
function reply(prompt: string) {
  const refs = prompt.match(/PPH-\d{5}/g) ?? [];
  const damage = /damage|charge/i.test(prompt);
  return JSON.stringify({
    rationale: 'keyword match',
    category: damage ? 'damage_dispute' : 'booking',
    urgency: 'normal',
    entities: {
      bookingRefs: [...new Set(refs)],
      invoiceRefs: [],
      equipment: [],
      dates: [],
      location: null,
    },
    confidence: 0.9,
  });
}

export type Provider = {
  calls: number;
  rejected: number;
  inFlight: number;
  peak: number;
};

// A pretend provider: each call takes `latencyMs`, and a call that
// arrives while `maxInFlight` others are running gets a 429.
export function mockProvider(opts: {
  latencyMs?: number;
  maxInFlight?: number;
  retryAfterMs?: number;
  onStart?: () => void;
  modelId?: string;
  down?: boolean;
}) {
  const { latencyMs = 100, maxInFlight = Infinity } = opts;
  const state: Provider = { calls: 0, rejected: 0, inFlight: 0, peak: 0 };
  const model = new MockLanguageModelV4({
    modelId: opts.modelId,
    doGenerate: async ({ prompt }) => {
      state.calls++;
      if (opts.down || state.inFlight >= maxInFlight) {
        state.rejected++;
        throw new APICallError({
          message: 'Rate limit reached',
          url: 'mock://provider',
          requestBodyValues: {},
          statusCode: 429,
          responseHeaders: {
            'retry-after-ms': String(opts.retryAfterMs ?? 300),
          },
          isRetryable: true,
        });
      }
      state.inFlight++;
      state.peak = Math.max(state.peak, state.inFlight);
      opts.onStart?.();
      try {
        await sleep(latencyMs);
        const last = prompt.at(-1)?.content;
        const text = JSON.stringify(last);
        return {
          content: [{ type: 'text' as const, text: reply(text) }],
          finishReason: { unified: 'stop' as const, raw: undefined },
          usage,
          warnings: [],
        };
      } finally {
        state.inFlight--;
      }
    },
  });
  return { model, state };
}
