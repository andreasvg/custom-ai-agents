import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { PgBoss } from 'pg-boss';
import { INGEST, SWEEP } from './queue.ts';

// What a scheduled run, a file watcher or a webhook would call.
export async function enqueueDirectory(
  boss: PgBoss,
  root: string,
): Promise<number> {
  const files = (await readdir(root))
    .filter((f) => f.endsWith('.md'))
    .map((f) => join(root, f));
  for (const path of files) {
    await boss.send(INGEST, { path }, { singletonKey: path });
  }
  await boss.send(SWEEP, { root, present: files });
  return files.length;
}
