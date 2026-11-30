-- One row per inbound email. The primary key is the idempotency key:
-- the message id the mail system gave the email.
create table inbound_messages (
  message_id   text primary key,
  received_at  timestamptz not null default now(),
  sender       text not null,
  subject      text not null,
  body         text not null,
  status       text not null default 'received',
  result       jsonb,
  route        text,
  run_id       text
);

-- Cached model replies, keyed by a hash of everything that shapes them.
create table response_cache (
  key         text primary key,
  value       jsonb not null,
  created_at  timestamptz not null default now()
);

-- The payment system's stand-in (Chapter 16): one charge per key.
create table damage_charges (
  idempotency_key text primary key,
  booking_ref     text not null,
  charge_pence    integer not null,
  refund_pence    integer not null,
  created_at      timestamptz not null default now()
);
