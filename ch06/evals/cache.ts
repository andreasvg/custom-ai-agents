import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import type { RunRecord } from './types.ts';

export const sha = (...parts: string[]) =>
  createHash('sha256').update(parts.join('\u0000')).digest('hex');

// The key covers everything that can change an answer, except the
// snapshot behind a model alias, which is only known after the call.
// Change the instructions, the enquiry or the model, and it misses.
export function cacheKey(
  model: string,
  instructions: string,
  text: string,
  run: number,
) {
  return sha(model, instructions, text, String(run));
}

const path = (key: string) => `results/cache/${key}.json`;

export function readCached(key: string): RunRecord | undefined {
  return existsSync(path(key))
    ? JSON.parse(readFileSync(path(key), 'utf8'))
    : undefined;
}

export function writeCached(key: string, record: RunRecord) {
  mkdirSync('results/cache', { recursive: true });
  writeFileSync(path(key), JSON.stringify(record));
}
