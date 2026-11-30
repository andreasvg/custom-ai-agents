import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { classifyEnquiry } from './classify.ts';

const folder = process.argv[2] ?? 'data/enquiries';
const names = (await readdir(folder)).sort();

// Classify every file in the folder.
const rows = await Promise.all(
  names.map(async (name) => {
    const text = await readFile(join(folder, name), 'utf8');
    return { name, result: await classifyEnquiry(text) };
  }),
);

for (const { name, result } of rows) {
  const c = result.classification;
  const verdict =
    result.status === 'classified' ? 'ok' : result.reason;
  console.log(
    name.replace('.txt', '').padEnd(20),
    verdict.padEnd(16),
    (c?.category ?? '-').padEnd(15),
    (c?.urgency ?? '-').padEnd(7),
    c?.confidence.toFixed(2) ?? '-',
  );
}
