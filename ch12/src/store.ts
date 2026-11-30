import { config } from './config.ts';
import { pool } from './db.ts';
import type { ParsedDoc } from './parse.ts';

export type Stored = { hash: string; heading: string; body: string };

// Replace a document and all its chunks in one transaction. A search
// sees the old chunks or the new ones, never a mixture, and a failure
// leaves the old ones in place. The filter columns are copied from
// the document row inside the database, so they cannot disagree.
export async function replaceDocument(
  doc: ParsedDoc,
  path: string,
  pipeline: string,
  chunks: Stored[],
  vectors: Map<string, string>,
): Promise<void> {
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    await db.query(
      `INSERT INTO documents (doc_id, source_path, title, doc_type,
         depot, access, effective_from, superseded_on, file_hash,
         pipeline)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (doc_id) DO UPDATE SET
         source_path = $2, title = $3, doc_type = $4, depot = $5,
         access = $6, effective_from = $7, superseded_on = $8,
         file_hash = $9, pipeline = $10,
         version = documents.version + 1, ingested_at = now()`,
      [doc.docId, path, doc.title, doc.docType, doc.depot, doc.access,
       doc.effectiveFrom, doc.supersededOn, doc.fileHash, pipeline],
    );
    await db.query('DELETE FROM chunks WHERE doc_id = $1', [doc.docId]);
    for (const [ord, k] of chunks.entries()) {
      await db.query(
        `INSERT INTO chunks (doc_id, ord, heading, body, chunk_hash,
           doc_type, depot, access, effective_from, superseded_on,
           embedding_model, embedding)
         SELECT doc_id, $2, $3, $4, $5, doc_type, depot, access,
                effective_from, superseded_on, $6, $7::halfvec
           FROM documents WHERE doc_id = $1`,
        [doc.docId, ord, k.heading, k.body, k.hash,
         config.embeddingModel, vectors.get(k.hash)],
      );
    }
    await db.query('COMMIT');
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  } finally {
    db.release();
  }
}
