import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pool } from './db.ts';
import { enqueueDirectory } from './enqueue.ts';
import { INGEST } from './queue.ts';
import { withBoss } from './run.ts';

const root = await mkdtemp(join(tmpdir(), 'bad-'));
const doc = (extra: string) =>
  `---\ndoc_id: x\ndoc_type: t\ntitle: T\n${extra}effective_from: ` +
  `2026-01-01\n---\n\n## One\n\nBody text.\n`;
await writeFile(join(root, 'good.md'), doc('access: public\n'));
await writeFile(join(root, 'unlabelled.md'),
  doc('').replace('doc_id: x', 'doc_id: y'));

await withBoss(async (boss) => {
  await pool.query('TRUNCATE documents CASCADE');
  await enqueueDirectory(boss, root);
  await boss.drain(INGEST);
  for (const j of await boss.findJobs<{ path: string }>(INGEST)) {
    if (!j.data.path.startsWith(root)) continue;
    const out = j.output as { message?: string; docId?: string };
    const wait = (j.startAfter.getTime() - j.startedOn.getTime()) / 1000;
    const next =
      j.state === 'retry' ? `, next try in ${Math.round(wait)}s` : '';
    console.log(
      j.data.path.slice(root.length + 1).padEnd(14),
      j.state.padEnd(10),
      `retries=${j.retryCount}${next}`,
    );
    console.log(`  ${out.message ?? 'ingested ' + out.docId}`);
  }
});
await rm(root, { recursive: true });
