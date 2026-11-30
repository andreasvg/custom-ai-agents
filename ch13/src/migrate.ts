import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pool } from './db.ts';

const dir = fileURLToPath(new URL('../migrations/', import.meta.url));

// Apply every migration file in name order. Each file is written to
// be safe to run twice, so this needs no bookkeeping table.
export async function migrate(): Promise<string[]> {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.sql'));
  for (const file of files.sort()) {
    await pool.query(await readFile(dir + file, 'utf8'));
  }
  return files;
}

if (import.meta.main) {
  console.log('applied:', (await migrate()).join(', '));
  await pool.end();
}
