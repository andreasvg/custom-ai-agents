-- Full-text search beside the vectors. The column is generated, so
-- it is rebuilt by the database whenever a chunk is written and
-- ingestion code does not change. Headings weigh more than bodies.
ALTER TABLE chunks ADD COLUMN IF NOT EXISTS tsv tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', heading), 'A') ||
    setweight(to_tsvector('english', body), 'B')
  ) STORED;

CREATE INDEX IF NOT EXISTS chunks_tsv_idx ON chunks USING gin (tsv);
