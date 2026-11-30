import { readdir, readFile } from 'node:fs/promises';
import { cosineSimilarity, embedMany } from 'ai';
import { allChunkers } from './chunk.ts';
import { config } from './config.ts';
import { embeddingModel } from './model.ts';
import { parseDocument } from './parse.ts';
import { questions } from './questions.ts';

const dir = new URL('../data/policies/', import.meta.url);
const docs = [];
for (const file of (await readdir(dir)).sort()) {
  docs.push(parseDocument(await readFile(new URL(file, dir), 'utf8')));
}
// Only documents in force: the superseded deposits file would
// otherwise answer the deposit questions with the wrong figures.
const live = docs.filter((d) => d.supersededOn === null);

const embed = (values: string[]) =>
  embedMany({
    model: embeddingModel,
    values,
    dimensions: config.embeddingDimensions,
  });
const { embeddings: qVectors } = await embed(questions.map((x) => x.q));

console.log('strategy        chunks  words  hit@1  hit@3  top3  tokens');
for (const c of allChunkers) {
  const chunks = live.flatMap((d) =>
    c.chunk(d).map((k) => ({ ...k, docId: d.docId })),
  );
  const { embeddings, usage } = await embed(
    chunks.map((k) => k.embedText),
  );
  let at1 = 0;
  let at3 = 0;
  let sent = 0;
  const missed: string[] = [];
  for (const [i, x] of questions.entries()) {
    const top = chunks
      .map((k, j) => ({
        k,
        s: cosineSimilarity(qVectors[i], embeddings[j]),
      }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .map((r) => r.k);
    const has = (k: (typeof top)[number]) =>
      k.docId === x.doc &&
      k.body.replace(/\s+/g, ' ').includes(x.answer);
    sent += top.reduce((n, k) => n + k.body.split(/\s+/).length, 0);
    if (has(top[0])) at1++;
    if (top.some(has)) at3++;
    else missed.push(x.q);
  }
  const mean = chunks.reduce((n, k) => n + k.body.split(/\s+/).length, 0);
  console.log(
    c.name.padEnd(15),
    String(chunks.length).padStart(5),
    (mean / chunks.length).toFixed(0).padStart(6),
    `${at1}/${questions.length}`.padStart(6),
    `${at3}/${questions.length}`.padStart(6),
    (sent / questions.length).toFixed(0).padStart(5),
    String(usage.tokens).padStart(7),
  );
  for (const m of missed) console.log(`    missed: ${m}`);
}
