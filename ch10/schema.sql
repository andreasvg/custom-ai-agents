CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE policy_sections (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  doc_id          text NOT NULL,
  doc_type        text NOT NULL,
  heading         text NOT NULL,
  body            text NOT NULL,
  depot           text,
  effective_from  date NOT NULL,
  superseded_on   date,
  embedding_model text NOT NULL,
  embedding       halfvec(1536) NOT NULL,
  UNIQUE (doc_id, heading)
);

-- HNSW can be built on an empty table. With 31 rows the planner
-- scans the table anyway; the index matters as the table grows.
CREATE INDEX policy_sections_embedding_idx
  ON policy_sections USING hnsw (embedding halfvec_cosine_ops);

-- Filter columns get ordinary indexes.
CREATE INDEX policy_sections_doc_type_idx ON policy_sections (doc_type);
