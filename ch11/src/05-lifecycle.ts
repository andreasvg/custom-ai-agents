import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.ts';
import { runOnce, withBoss } from './run.ts';

// Work on a copy, so the source files stay as they are.
const root = await mkdtemp(join(tmpdir(), 'policies-'));
await cp(fileURLToPath(new URL('../data/policies/', import.meta.url)),
  root, { recursive: true });
await pool.query('TRUNCATE documents CASCADE');

const edit = async (file: string, fn: (s: string) => string) => {
  const path = join(root, file);
  await writeFile(path, fn(await readFile(path, 'utf8')));
};

await withBoss(async (boss) => {
  console.log('1. First run');
  await runOnce(boss, root);
  console.log('2. Cosmetic change to terms-of-hire.md only');
  await edit('terms-of-hire.md', (s) => s.replace(/\n/g, ' \r\n'));
  await runOnce(boss, root);
  console.log('3. One sentence changed in deposits.md');
  await edit('deposits.md', (s) =>
    s.replace('within five working days', 'within three working days'));
  await runOnce(boss, root);
  console.log('4. cancellations.md deleted from the source folder');
  await rm(join(root, 'cancellations.md'));
  await runOnce(boss, root);
  const { rows } = await pool.query(
    `SELECT doc_id, version FROM documents ORDER BY doc_id`);
  console.log(rows.map((r) => `${r.doc_id}=v${r.version}`).join(' '));
});
await rm(root, { recursive: true });
