import type { Pool } from 'pg';

// US dollars per million tokens, from the provider's price page on
// 30 November 2026. A million tokens at $1 is one micro-dollar per
// token, so these numbers are also micro-dollars per token.
export const prices: Record<string, Price> = {
  'gpt-5.4-mini': { input: 0.75, cachedInput: 0.075, output: 4.5 },
  'gpt-5.4-nano': { input: 0.2, cachedInput: 0.02, output: 1.25 },
};
type Price = { input: number; cachedInput: number; output: number };

export type Usage = {
  inputTokens: { total?: number; cacheRead?: number };
  outputTokens: { total?: number };
};

// The reply names a dated snapshot ("gpt-5.4-mini-2026-03-17"), so
// match on the longest known prefix.
export function priceFor(modelId: string): Price | undefined {
  const known = Object.keys(prices)
    .filter((id) => modelId.startsWith(id))
    .sort((a, b) => b.length - a.length);
  return known[0] ? prices[known[0]] : undefined;
}

export function costMicroUsd(modelId: string, usage: Usage): number {
  const price = priceFor(modelId);
  if (!price) throw new Error(`No price for model ${modelId}`);
  const input = usage.inputTokens.total ?? 0;
  const cached = usage.inputTokens.cacheRead ?? 0;
  const output = usage.outputTokens.total ?? 0;
  return Math.round(
    (input - cached) * price.input +
      cached * price.cachedInput +
      output * price.output,
  );
}

export async function spentToday(pool: Pool, tenant: string) {
  const { rows } = await pool.query(
    `select coalesce(sum(cost_micro_usd), 0)::bigint as spent
       from llm_usage
      where tenant = $1 and at >= date_trunc('day', now())`,
    [tenant],
  );
  return Number(rows[0].spent);
}
