import { MockLanguageModelV4 } from 'ai/test';
import type { Classification } from '../src/schema.ts';

export type Reply = string | { text: string; finish: 'length' };

// A scripted model: each call returns the next reply. No network, no key.
export function scripted(...replies: Reply[]) {
  const usage = {
    inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
    outputTokens: { total: 5, text: 5, reasoning: 0 },
  };
  return new MockLanguageModelV4({
    modelId: 'mock-snapshot-1',
    doGenerate: replies.map((reply) => {
      const { text, finish } =
        typeof reply === 'string'
          ? { text: reply, finish: 'stop' }
          : reply;
      return {
        content: [{ type: 'text' as const, text }],
        finishReason: {
          unified: finish as 'stop' | 'length',
          raw: undefined,
        },
        usage,
        warnings: [],
      };
    }),
  });
}

export const enquiry = 'Please extend PPH-21877 until Friday 19th.';

export const good: Classification = {
  rationale: 'Asks to extend booking PPH-21877.',
  category: 'change',
  urgency: 'normal',
  entities: {
    bookingRefs: ['PPH-21877'],
    invoiceRefs: [],
    equipment: ['scaffold tower'],
    dates: ['Friday 19th'],
    location: 'Harrogate',
  },
  confidence: 0.9,
};

// A reply built from the good one, with fields overridden.
export const reply = (changes: Partial<Classification>) =>
  JSON.stringify({ ...good, ...changes });
