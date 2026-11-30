import { readFile } from 'node:fs/promises';
import { chunkerByName } from './chunk.ts';
import { sha256 } from './text.ts';
import { config } from './config.ts';
import { pool } from './db.ts';
import { embedNew } from './embed.ts';
import { parseDocument } from './parse.ts';
import { replaceDocument } from './store.ts';

export type Outcome = {
  docId: string;
  action: 'created' | 'updated' | 'unchanged';
  chunks: number;
  embedded: number;
  tokens: number;
};

export async function ingestFile(path: string): Promise<Outcome> {
  const doc = parseDocument(await readFile(path, 'utf8'));
  const chunker = chunkerByName(config.chunker);
  // The file hash alone is not enough: a new chunker or embedding
  // model must also trigger re-ingestion of an unchanged file.
  const pipeline =
    `${chunker.name}:${config.embeddingModel}:` +
    `${config.embeddingDimensions}`;
  const { rows } = await pool.query(
    'SELECT file_hash, pipeline FROM documents WHERE doc_id = $1',
    [doc.docId],
  );
  const old = rows[0];
  const base = { docId: doc.docId, chunks: 0, embedded: 0, tokens: 0 };
  if (old?.file_hash === doc.fileHash && old.pipeline === pipeline) {
    return { ...base, action: 'unchanged' };
  }

  const chunks = chunker.chunk(doc).map((k) => ({
    ...k,
    hash: sha256(k.embedText),
  }));
  const texts = new Map(chunks.map((k) => [k.hash, k.embedText]));
  const { vectors, tokens, embedded } = await embedNew(texts);
  await replaceDocument(doc, path, pipeline, chunks, vectors);
  const action = old ? 'updated' : 'created';
  return { ...base, action, chunks: chunks.length, embedded, tokens };
}
