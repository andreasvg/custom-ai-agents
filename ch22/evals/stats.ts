// Small, pure statistics helpers. No dependencies, easy to test.

export function mean(xs: number[]): number {
  if (xs.length === 0) return NaN;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

// Wilson score interval for k successes in n trials (95% by default).
// Unlike the textbook interval it behaves at k = 0, k = n and small n.
export function wilson(k: number, n: number, z = 1.96) {
  if (n === 0) return { low: 0, high: 1 };
  const p = k / n;
  const d = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / d;
  const spread = Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  const half = (z * spread) / d;
  return {
    low: Math.max(0, centre - half),
    high: Math.min(1, centre + half),
  };
}

// Probability that a random positive outscores a random negative.
// 0.5 means the score carries no information; 1 means it separates.
export function auroc(
  scores: number[],
  positive: boolean[],
): number | null {
  let wins = 0;
  let pairs = 0;
  for (let i = 0; i < scores.length; i++) {
    for (let j = 0; j < scores.length; j++) {
      if (!positive[i] || positive[j]) continue;
      pairs++;
      if (scores[i]! > scores[j]!) wins++;
      else if (scores[i] === scores[j]) wins += 0.5;
    }
  }
  return pairs === 0 ? null : wins / pairs;
}
