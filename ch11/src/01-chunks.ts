import { readdir, readFile } from 'node:fs/promises';
import { allChunkers } from './chunk.ts';
import { bySection } from './section.ts';
import { parseDocument } from './parse.ts';

const dir = new URL('../data/policies/', import.meta.url);
const docs = [];
for (const file of (await readdir(dir)).sort()) {
  docs.push(parseDocument(await readFile(new URL(file, dir), 'utf8')));
}

console.log('strategy          chunks  min  mean  max  (words)');
for (const c of allChunkers) {
  const sizes = docs
    .flatMap((d) => c.chunk(d))
    .map((k) => k.body.split(/\s+/).length);
  const mean = sizes.reduce((a, b) => a + b, 0) / sizes.length;
  console.log(
    c.name.padEnd(17),
    String(sizes.length).padStart(6),
    String(Math.min(...sizes)).padStart(4),
    mean.toFixed(0).padStart(5),
    String(Math.max(...sizes)).padStart(4),
  );
}

const staff = docs.find((d) => d.docId === 'staff-depot-notes')!;
console.log(`\n${staff.docId} (${staff.access}) by section:`);
for (const k of bySection(100, true).chunk(staff)) {
  console.log(`- ${k.heading}: ${k.body.split(/\s+/).length} words`);
}
