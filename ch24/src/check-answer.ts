import { judge } from './faithful.ts';
import { redact } from './redact.ts';
import type { Executed } from './sql-tool.ts';

export type Failure = { reason: 'personal-data' | 'unfaithful';
  detail?: string };

// Two checks between the model's explanation and the reader. The first
// is code (Chapter 19's redaction finds personal data in a reply); the
// second is a model (Chapter 13's judge reads the explanation against
// the query and the rows it was written from).
export async function checkAnswer(
  text: string, last: Executed,
): Promise<Failure | undefined> {
  if (redact(text) !== text) return { reason: 'personal-data' };
  const { sql, result } = last;
  const evidence = [`SQL: ${sql}`,
    `Columns: ${result.columns.join(', ')}\n` +
    `Rows: ${JSON.stringify(result.rows)}` +
    (result.truncated ? '\n(more rows were cut off)' : '')];
  const v = await judge(text, evidence);
  return v.faithful ? undefined
    : { reason: 'unfaithful', detail: v.unsupported.join('; ') };
}
