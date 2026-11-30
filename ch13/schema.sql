CREATE EXTENSION IF NOT EXISTS vector;

-- One row per source document: what we ingested and how.
CREATE TABLE documents (
  doc_id         text PRIMARY KEY,
  source_path    text NOT NULL,
  title          text NOT NULL,
  doc_type       text NOT NULL,
  depot          text,
  access         text NOT NULL
                 CHECK (access IN ('public', 'staff')),
  effective_from date NOT NULL,
  superseded_on  date,
  file_hash      text NOT NULL,
  pipeline       text NOT NULL,
  version        int NOT NULL DEFAULT 1,
  ingested_at    timestamptz NOT NULL DEFAULT now()
);

-- One row per chunk. The filter columns are copied from the document
-- so that a search filters and uses the vector index on one table.
CREATE TABLE chunks (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  doc_id          text NOT NULL
                  REFERENCES documents (doc_id) ON DELETE CASCADE,
  ord             int NOT NULL,
  heading         text NOT NULL,
  body            text NOT NULL,
  chunk_hash      text NOT NULL,
  doc_type        text NOT NULL,
  depot           text,
  access          text NOT NULL,
  effective_from  date NOT NULL,
  superseded_on   date,
  embedding_model text NOT NULL,
  embedding       halfvec(1536) NOT NULL,
  UNIQUE (doc_id, ord)
);

CREATE INDEX chunks_embedding_idx
  ON chunks USING hnsw (embedding halfvec_cosine_ops);
CREATE INDEX chunks_hash_idx ON chunks (chunk_hash);
