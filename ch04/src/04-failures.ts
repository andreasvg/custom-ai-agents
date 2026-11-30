import { MockLanguageModelV4 } from 'ai/test';
import { createApp } from './app.ts';
import { MemoryStore } from './store.ts';

type Part = Record<string, unknown>;
const usage = {
  inputTokens: {
    total: 20,
    noCache: 20,
    cacheRead: 0,
    cacheWrite: 0,
  },
  outputTokens: { total: 4, text: 4, reasoning: 0 },
};
const text = (delta: string): Part => ({
  type: 'text-delta',
  id: '1',
  delta,
});

// A fake model whose stream plays some parts, then misbehaves.
function fakeModel(
  parts: Part[],
  ending: 'error' | 'stall' | 'cut-off',
) {
  return new MockLanguageModelV4({
    doStream: async ({ abortSignal }) => ({
      stream: new ReadableStream({
        async start(controller) {
          controller.enqueue({ type: 'stream-start', warnings: [] });
          controller.enqueue({ type: 'text-start', id: '1' });
          for (const part of parts) controller.enqueue(part);
          if (ending === 'error') {
            await new Promise((r) => setTimeout(r, 50));
            controller.error(new Error('connection reset'));
          } else if (ending === 'stall') {
            abortSignal?.addEventListener('abort', () =>
              controller.error(abortSignal.reason),
            );
          } else {
            controller.enqueue({ type: 'text-end', id: '1' });
            controller.enqueue({
              type: 'finish',
              usage,
              finishReason: { unified: 'length', raw: 'length' },
            });
            controller.close();
          }
        },
      }) as never,
    }),
  });
}

async function scenario(label: string, model: MockLanguageModelV4) {
  const store = new MemoryStore();
  const app = createApp({
    store,
    model,
    timeout: { firstChunkMs: 5_000, chunkMs: 300, totalMs: 5_000 },
  });
  const id = await store.create();
  const res = await app.request(`/conversations/${id}/messages`, {
    method: 'POST',
    body: JSON.stringify({ text: 'Is the marquee booked?' }),
  });
  console.log(`## ${label}: HTTP ${res.status}`);
  console.log((await res.text()).trim());
  console.log(
    `saved messages: ${(await store.history(id))!.length}\n`,
  );
}

await scenario(
  'error mid-stream',
  fakeModel([text('The marquee '), text('is')], 'error'),
);
await scenario(
  'stall',
  fakeModel([text('The marquee '), text('is')], 'stall'),
);
await scenario(
  'cut off',
  fakeModel([text('The marquee is')], 'cut-off'),
);
