import { MockLanguageModelV4 } from 'ai/test';
import { classifyEnquiry } from './classify.ts';
import type { Classification } from './schema.ts';

// A scripted model: each call returns the next reply. No network, no key.
function scripted(...replies: Array<[string, 'stop' | 'length']>) {
  const usage = {
    inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
    outputTokens: { total: 1, text: 1, reasoning: 0 },
  };
  return new MockLanguageModelV4({
    doGenerate: replies.map(([text, unified]) => ({
      content: [{ type: 'text' as const, text }],
      finishReason: { unified, raw: undefined },
      usage,
      warnings: [],
    })),
  });
}

const good: Classification = {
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
const json = (c: object) => JSON.stringify(c);
const enquiry = 'Please extend PPH-21877 until Friday 19th.';

const cases: Record<string, Array<[string, 'stop' | 'length']>> = {
  'truncated twice': [
    ['{"rationale": "Asks to ext', 'length'],
    ['{"rationale": "Asks to ext', 'length'],
  ],
  'bad first, good second': [
    ['Sure! Here is the JSON you asked for.', 'stop'],
    [json(good), 'stop'],
  ],
  'invented reference': [
    [json({
      ...good,
      entities: { ...good.entities, bookingRefs: ['PPH-99999'] },
    }), 'stop'],
  ],
  'low confidence': [[json({ ...good, confidence: 0.4 }), 'stop']],
};

for (const [name, replies] of Object.entries(cases)) {
  const model = scripted(...replies);
  const result = await classifyEnquiry(enquiry, { model });
  const why = result.status === 'classified' ? '' : result.reason;
  console.log(name.padEnd(24), result.status, why);
  console.log(' '.repeat(24), 'calls:', model.doGenerateCalls.length);
}
