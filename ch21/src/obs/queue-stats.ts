import type { Pool } from 'pg';

// `getQueue()` counts are refreshed by pg-boss's maintenance pass, so
// we ask the table. A job in a retry delay has a future `start_after`:
// it is delayed, not waiting, and must not count as a stuck job.
export async function queueStats(pool: Pool, queue: string) {
  const { rows } = await pool.query(
    `with j as (
       select state, start_after,
              state in ('created', 'retry')
                and start_after <= now() as ready
         from pgboss.job where name = $1)
     select count(*) filter (where ready)::int as ready,
            count(*) filter (where state = 'active')::int as active,
            count(*) filter (where state in ('created', 'retry')
                               and not ready)::int as delayed,
            coalesce(extract(epoch from now() -
              min(start_after) filter (where ready)), 0) as oldest
       from j`,
    [queue],
  );
  const r = rows[0];
  return {
    ready: r.ready as number,
    active: r.active as number,
    delayed: r.delayed as number,
    oldestReadySeconds: Number(r.oldest),
  };
}
