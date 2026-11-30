import { Hono } from 'hono';
import type { PgBoss } from 'pg-boss';
import type { Pool } from 'pg';
import { z } from 'zod';
import { DECIDE } from '../queue.ts';
import type { DecideJob } from '../queue.ts';
import { storeAndEnqueue } from './inbox.ts';

const emailSchema = z.object({
  messageId: z.string().min(1).max(200),
  from: z.string().min(1),
  subject: z.string(),
  body: z.string().min(1).max(50_000),
});

export function createApp(deps: { pool: Pool; boss: PgBoss }) {
  const { pool, boss } = deps;
  const app = new Hono();

  app.get('/healthz', (c) => c.json({ ok: true }));

  // The mail provider's webhook. Accept, record, enqueue, answer.
  // No model call happens on this request.
  app.post('/inbound-email', async (c) => {
    const parsed = emailSchema.safeParse(
      await c.req.json().catch(() => null),
    );
    if (!parsed.success) return c.json({ error: 'invalid email' }, 400);
    const isNew = await storeAndEnqueue(pool, boss, parsed.data);
    return c.json(
      { messageId: parsed.data.messageId, duplicate: !isNew },
      202,
    );
  });

  app.get('/messages/:id', async (c) => {
    const { rows } = await pool.query(
      `select message_id, status, route, run_id, result
         from inbound_messages where message_id = $1`,
      [c.req.param('id')],
    );
    if (!rows[0]) return c.json({ error: 'not found' }, 404);
    return c.json(rows[0]);
  });

  // Claims waiting for the operations manager.
  app.get('/approvals', async (c) => {
    const { rows } = await pool.query(
      `select message_id, run_id, subject from inbound_messages
        where status = 'awaiting_approval' order by received_at`,
    );
    return c.json(rows);
  });

  // A decision is also just a job: the worker owns the workflow.
  app.post('/approvals/:runId', async (c) => {
    const body = await c.req.json().catch(() => null);
    if (typeof body?.approved !== 'boolean') {
      return c.json({ error: 'approved (boolean) is required' }, 400);
    }
    const job: DecideJob = {
      runId: c.req.param('runId'),
      approved: body.approved,
      by: String(body.by ?? 'operations manager'),
    };
    // One decision per run: a second click is dropped while queued.
    await boss.send(DECIDE, job, { singletonKey: job.runId });
    return c.json({ queued: true }, 202);
  });

  return app;
}
