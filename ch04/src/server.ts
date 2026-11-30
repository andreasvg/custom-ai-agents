import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { config } from './config.ts';
import { chatModel } from './model.ts';
import { MemoryStore } from './store.ts';

const app = createApp({ store: new MemoryStore(), model: chatModel });
const server = serve(
  { fetch: app.fetch, port: config.port },
  (info) => {
    console.log(`Desk assistant listening on port ${info.port}`);
  },
);

// Stop accepting connections, then let open streams finish or abort.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close());
}
