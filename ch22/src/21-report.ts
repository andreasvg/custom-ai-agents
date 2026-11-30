import { pool } from './db.ts';
import { rerouteRates, shadowAgreement } from './online/feedback.ts';

const pct = (x: number) => `${(100 * x).toFixed(0)}%`;
for (const r of await rerouteRates(pool)) {
  console.log(
    r.arm.padEnd(9),
    r.snapshot,
    `re-routed ${r.rerouted}/${r.sent}`,
    `(${pct(r.low)}-${pct(r.high)})`,
  );
}
const s = await shadowAgreement(pool);
console.log(
  `shadow agrees ${s.same}/${s.pairs} (${pct(s.low)}-${pct(s.high)})`,
  `cost $${(s.shadow_cost / 1e6).toFixed(4)} against`,
  `$${(s.served_cost / 1e6).toFixed(4)} served`,
);
await pool.end();
