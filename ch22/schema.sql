-- One row per model answer to a live message. `role` says whether
-- the answer was served to the operator or only recorded (shadow).
CREATE TABLE triage_outcomes (
  message_id  text NOT NULL,
  role        text NOT NULL CHECK (role IN ('served', 'shadow')),
  arm         text NOT NULL CHECK (arm IN ('baseline', 'candidate')),
  identity    text NOT NULL,   -- snapshot + instructions + schema
  snapshot    text NOT NULL,
  status      text NOT NULL,
  category    text,
  cost_micro_usd integer NOT NULL,
  latency_ms  integer NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (message_id, role)
);

-- What an operator did to a served answer. No row means no signal,
-- not approval: people do not click "fine".
CREATE TABLE feedback (
  message_id         text PRIMARY KEY,
  corrected_category text NOT NULL,
  created_at         timestamptz NOT NULL DEFAULT now()
);

-- Scheduled evaluation runs, so drift is a query, not a memory.
CREATE TABLE eval_runs (
  id          bigserial PRIMARY KEY,
  series      text NOT NULL,   -- the alias we ask for
  identity    text NOT NULL,
  snapshot    text NOT NULL,
  dataset     text NOT NULL,
  right_cases integer NOT NULL,
  cases       integer NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
