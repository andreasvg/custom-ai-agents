import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { classifyEnquiry } from './classify.ts';

// Usage: node classify-enquiry.ts <file-or-folder>
const target = process.argv[2];
if (!target) {
  console.error('Usage: node src/classify-enquiry.ts <file|folder>');
  process.exit(2);
}

const stat = await readdir(target).catch(() => null);
const files = stat
  ? stat.sort().map((name) => join(target, name))
  : [target];

for (const file of files) {
  const result = await classifyEnquiry(await readFile(file, 'utf8'));
  console.log(`\n${file}`);
  console.log(JSON.stringify(result, null, 2));
}
