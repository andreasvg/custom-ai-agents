import { tool } from 'ai';
import { z } from 'zod';
import { db } from './config.ts';
import { redact } from './redact.ts';
import { runReadOnly, type QueryResult } from './run-sql.ts';
import { checkSql } from './sql-guard.ts';

export type Executed = { sql: string; result: QueryResult };

const clean = (v: unknown) =>
  typeof v === 'string' ? redact(v).slice(0, db.maxCellChars) : v;

// The model's only way to reach data. Refusals and database errors
// come back as data (Chapter 7), so the model can correct itself.
// `log` records each successful run for scoring and for checks.
export const runSql = (log: Executed[]) =>
  tool({
    description:
      'Run one read-only PostgreSQL SELECT against the analytics ' +
      `views. At most ${db.maxRows} rows come back. On failure the ` +
      'result has an error message: read it and correct the query.',
    inputSchema: z.object({
      sql: z.string().describe('A single SELECT statement.'),
    }),
    execute: async ({ sql }) => {
      const verdict = await checkSql(sql);
      if (!verdict.ok) return { error: verdict.reason };
      try {
        const result = await runReadOnly(sql);
        log.push({ sql, result });
        return {
          columns: result.columns,
          rows: result.rows.map((r) => r.map(clean)),
          truncated: result.truncated,
        };
      } catch (e) {
        return { error: (e as Error).message };
      }
    },
  });
