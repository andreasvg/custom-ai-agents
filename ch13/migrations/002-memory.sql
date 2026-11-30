-- Three kinds of memory, three tables. A thread is one conversation;
-- a resource is whoever the memory belongs to (here, a customer).
CREATE TABLE IF NOT EXISTS threads (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id   text NOT NULL,
  summary       text NOT NULL DEFAULT '',
  summarised    int NOT NULL DEFAULT 0,  -- messages folded into summary
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  thread_id   uuid NOT NULL REFERENCES threads (id) ON DELETE CASCADE,
  role        text NOT NULL CHECK (role IN ('user', 'assistant')),
  content     text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS messages_thread_idx
  ON messages (thread_id, id);

-- Working memory: one small typed record per resource.
CREATE TABLE IF NOT EXISTS working_memory (
  resource_id text PRIMARY KEY,
  data        jsonb NOT NULL DEFAULT '{}',
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Semantic memory: short notes, searched by meaning. The table is
-- small per customer, so an exact scan within one resource is enough.
CREATE TABLE IF NOT EXISTS memories (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  resource_id   text NOT NULL,
  note          text NOT NULL,
  source_thread uuid,
  embedding     halfvec(1536) NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS memories_resource_idx
  ON memories (resource_id);
