import { serve } from '@hono/node-server';
import { config } from '../config.ts';
import { pool } from '../db.ts';
import { startBoss } from '../queue.ts';
import { createApp } from './app.ts';

const boss = await startBoss('api');
const app = createApp({ pool, boss });
const server = serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`api listening on port ${info.port}`);
});

// Stop accepting requests, then close what the requests used.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(async () => {
      await boss.stop({ graceful: true });
      await pool.end();
      process.exit(0);
    });
  });
}
