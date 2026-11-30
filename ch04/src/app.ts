import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import type { LanguageModel } from 'ai';
import { streamReply, type Timeouts } from './reply.ts';
import type { ConversationStore } from './store.ts';

type Deps = {
  store: ConversationStore;
  model: LanguageModel;
  timeout?: Timeouts;
};

export function createApp({ store, model, timeout }: Deps) {
  const app = new Hono();
  const busy = new Set<string>(); // conversations with a reply in flight

  app.post('/conversations', async (c) => {
    return c.json({ id: await store.create() }, 201);
  });

  app.get('/conversations/:id', async (c) => {
    const history = await store.history(c.req.param('id'));
    return history
      ? c.json(history)
      : c.json({ error: 'not found' }, 404);
  });

  app.post('/conversations/:id/messages', async (c) => {
    // Everything that can be rejected is rejected before streaming
    // starts, while we can still send a proper status code.
    const id = c.req.param('id');
    const body = await c.req.json().catch(() => null);
    const text =
      typeof body?.text === 'string' ? body.text.trim() : '';
    if (!text) return c.json({ error: 'text is required' }, 400);
    const history = await store.history(id);
    if (!history) return c.json({ error: 'not found' }, 404);
    if (busy.has(id)) {
      return c.json({ error: 'reply in progress' }, 409);
    }
    busy.add(id);

    const userMessage = { role: 'user', content: text } as const;
    return streamSSE(c, async (stream) => {
      // The client going away must stop the model call too.
      const controller = new AbortController();
      stream.onAbort(() => controller.abort('client disconnected'));
      const send = (event: string, data: object) =>
        stream.writeSSE({ event, data: JSON.stringify(data) });

      try {
        const events = streamReply({
          model,
          history: [...history, userMessage],
          signal: controller.signal,
          timeout,
        });
        for await (const event of events) {
          if (event.type === 'delta') {
            await send('delta', { text: event.text });
          } else if (event.type === 'done') {
            // Commit the whole turn only now that it is complete.
            await store.append(id, [
              userMessage,
              { role: 'assistant', content: event.text },
            ]);
            await send('done', {
              inputTokens: event.inputTokens,
              outputTokens: event.outputTokens,
            });
          } else {
            await send('error', { code: event.code });
          }
        }
      } finally {
        busy.delete(id);
      }
    });
  });

  return app;
}
