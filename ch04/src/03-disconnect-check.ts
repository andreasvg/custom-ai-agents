import { serve } from '@hono/node-server';
import { createOpenAI } from '@ai-sdk/openai';
import { createApp } from './app.ts';
import { config } from './config.ts';
import { MemoryStore } from './store.ts';

// Wrap fetch so we can see what happens to the upstream request.
const t0 = Date.now();
const log = (what: string) =>
  console.log(`${String(Date.now() - t0).padStart(5)} ms  ${what}`);

const openai = createOpenAI({
  apiKey: config.openaiApiKey,
  fetch: async (url, init) => {
    log('upstream request started');
    init?.signal?.addEventListener('abort', () =>
      log('upstream request ABORTED'),
    );
    return fetch(url, init);
  },
});

const store = new MemoryStore();
const app = createApp({ store, model: openai(config.chatModel) });
const server = serve({ fetch: app.fetch, port: 0 });
const { port } = server.address() as { port: number };

const id = await store.create();
const response = await fetch(
  `http://localhost:${port}/conversations/${id}/messages`,
  {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      text: 'Write a long, detailed checklist for inspecting a marquee.',
    }),
  },
);

let chunks = 0;
for await (const _ of response.body!) {
  if (++chunks === 5) {
    log('client disconnects');
    break; // leaving the loop cancels the response body
  }
}

await new Promise((resolve) => setTimeout(resolve, 1500));
log(`messages saved: ${(await store.history(id))!.length}`);
server.close();
