import type { PostgresStore } from '@mastra/pg';

// Our own table, beside Mastra's snapshots. The primary key is the
// idempotency key: a second attempt at a charge becomes a no-op.
export async function ensurePaymentsTable(store: PostgresStore) {
  await store.db.none(`
    create table if not exists damage_charges (
      idempotency_key text primary key,
      booking_ref     text not null,
      charge_pence    integer not null,
      refund_pence    integer not null,
      created_at      timestamptz not null default now()
    )`);
}

/** True if this call made the charge; false if it already existed. */
export async function recordCharge(
  store: PostgresStore,
  req: {
    key: string;
    bookingRef: string;
    chargeGbp: number;
    refundGbp: number;
  },
): Promise<boolean> {
  const rows = await store.db.any(
    `insert into damage_charges
       (idempotency_key, booking_ref, charge_pence, refund_pence)
     values ($1, $2, $3, $4)
     on conflict (idempotency_key) do nothing
     returning idempotency_key`,
    [
      req.key,
      req.bookingRef,
      Math.round(req.chargeGbp * 100),
      Math.round(req.refundGbp * 100),
    ],
  );
  const made = rows.length === 1;
  // Test hook for Section 16.5: die after the money moved but before
  // the workflow could record that the step finished.
  if (made && process.env.CRASH_AFTER_CHARGE) {
    process.kill(process.pid, 'SIGKILL');
  }
  return made;
}
