// US dollars per million tokens, from the provider's price page on
// 30 November 2026 (as in Chapter 21): micro-dollars per token.
const prices: Record<string, { input: number; output: number }> = {
  'gpt-5.4-mini': { input: 0.75, output: 4.5 },
  'gpt-5.4-nano': { input: 0.2, output: 1.25 },
};

// Replies name a dated snapshot, so match on the longest known prefix.
export function costMicroUsd(
  modelId: string,
  inputTokens: number,
  outputTokens: number,
): number {
  const known = Object.keys(prices)
    .filter((id) => modelId.startsWith(id))
    .sort((a, b) => b.length - a.length)[0];
  if (!known) throw new Error(`No price for model ${modelId}`);
  const p = prices[known]!;
  return Math.round(inputTokens * p.input + outputTokens * p.output);
}
