import pg from 'pg';
import { db } from './config.ts';

// Dates stay strings (no time zone surprises); counts and sums become
// numbers. Safe at this scale; not for values beyond 2^53.
pg.types.setTypeParser(1082, (v) => v);
for (const oid of [20, 1700]) pg.types.setTypeParser(oid, Number);

export const ownerPool = new pg.Pool({ connectionString: db.ownerUrl });
export const analystPool = new pg.Pool({
  connectionString: db.analystUrl,
  max: 4,
});
