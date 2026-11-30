import { generateText, isStepCount, Output } from 'ai';
import { z } from 'zod';
import { assertNoTrifecta } from './capabilities.ts';
import { config } from './config.ts';
import { checkAnswer, type Failure } from './check-answer.ts';
import { buildInstructions } from './instructions.ts';
import { chatModel } from './model.ts';
import type { QueryResult } from './run-sql.ts';
import type { Detail } from './schema-context.ts';
import { runSql, type Executed } from './sql-tool.ts';

const outputSchema = z.object({
  status: z.enum(['answered', 'cannot_answer']),
  answer: z.string(),
});

export type Analysis =
  | { kind: 'answer'; text: string; sql: string; result: QueryResult }
  | { kind: 'refusal'; reason: Reason; detail?: string };
export type Reason = 'declined' | 'no-query' | 'step-limit'
  | Failure['reason'];

type Extras = {
  steps: number; tokens: number; executed: Executed[];
  rejected: string[]; attempted: string[];
};
type Options = { detail?: Detail; judged?: boolean; base?: string };

// Layer 0, at design time: the one tool reads private data and returns
// text others wrote, but nothing can carry data out (Chapter 19).
const declared = {
  runSql: { privateData: true, untrustedText: true, egress: 'none' },
} as const;

export async function analyse(
  question: string,
  options: Options = {},
): Promise<Analysis & Extras> {
  const { detail = 'documented', judged = true } = options;
  assertNoTrifecta(['runSql'], declared);
  const log: Executed[] = [];
  const { instructions } = await buildInstructions(detail, options.base);
  const rejected: string[] = [];
  const attempted: string[] = [];
  const result = await generateText({
    model: chatModel,
    instructions,
    tools: { runSql: runSql(log) },
    stopWhen: isStepCount(6),
    timeout: { totalMs: 90_000, stepMs: config.requestTimeoutMs },
    output: Output.object({ schema: outputSchema }),
    prompt: question,
    onStepFinish: (s) => {
      for (const c of s.toolCalls) {
        attempted.push((c.input as { sql: string }).sql);
      }
      for (const r of s.toolResults) {
        const out = r.output as { error?: string };
        if (out.error) rejected.push(out.error);
      }
    },
  });
  const steps = result.steps.length;
  const tokens = result.usage.totalTokens ?? 0;
  const done = (a: Analysis) =>
    ({ ...a, steps, tokens, rejected, attempted, executed: log });

  let final;
  try {
    final = result.output;
  } catch {
    return done({ kind: 'refusal', reason: 'step-limit' });
  }
  if (final.status === 'cannot_answer') {
    return done({ kind: 'refusal', reason: 'declined',
      detail: final.answer });
  }
  const last = log.at(-1);
  if (!last) return done({ kind: 'refusal', reason: 'no-query' });
  const bad = judged && await checkAnswer(final.answer, last);
  if (bad) return done({ kind: 'refusal', ...bad });
  return done({ kind: 'answer', text: final.answer, sql: last.sql,
    result: last.result });
}
