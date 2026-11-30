import type { Pool } from 'pg';
import { wilson } from '../../evals/stats.ts';

export async function recordCorrection(
  pool: Pool,
  messageId: string,
  category: string,
) {
  await pool.query(
    `INSERT INTO feedback (message_id, corrected_category)
     VALUES ($1, $2) ON CONFLICT (message_id) DO NOTHING`,
    [messageId, category],
  );
}

// Of the answers sent on automatically, how many did a person
// re-route? A lower bound on the error rate: silence is not approval.
export async function rerouteRates(pool: Pool) {
  const { rows } = await pool.query(
    `SELECT o.arm, o.snapshot,
            count(*)::int AS sent,
            count(f.message_id) FILTER (
              WHERE f.corrected_category IS DISTINCT FROM o.category
            )::int AS rerouted
       FROM triage_outcomes o
       LEFT JOIN feedback f USING (message_id)
      WHERE o.role = 'served' AND o.status = 'classified'
      GROUP BY o.arm, o.snapshot`,
  );
  return rows.map((r) => ({ ...r, ...wilson(r.rerouted, r.sent) }));
}

// Where the unseen candidate and the served answer disagree.
export async function shadowAgreement(pool: Pool) {
  const { rows } = await pool.query(
    `SELECT count(*)::int AS pairs,
            count(*) FILTER (WHERE s.category = h.category)::int AS same,
            sum(h.cost_micro_usd)::int AS shadow_cost,
            sum(s.cost_micro_usd)::int AS served_cost
       FROM triage_outcomes s
       JOIN triage_outcomes h USING (message_id)
      WHERE s.role = 'served' AND h.role = 'shadow'`,
  );
  const r = rows[0];
  return { ...r, ...wilson(r.same, r.pairs) };
}
