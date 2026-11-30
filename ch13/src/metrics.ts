// `ranked` holds chunk ids, best first. `relevant` is the set of
// chunk ids a person has judged to answer the question.
export function recallAtK(
  ranked: number[],
  relevant: Set<number>,
  k: number,
): number {
  if (relevant.size === 0) return 0;
  const found = ranked.slice(0, k).filter((id) => relevant.has(id));
  return new Set(found).size / relevant.size;
}

// 1 / rank of the first relevant result, or 0 if there is none.
export function reciprocalRank(
  ranked: number[],
  relevant: Set<number>,
): number {
  const i = ranked.findIndex((id) => relevant.has(id));
  return i < 0 ? 0 : 1 / (i + 1);
}

export const mean = (xs: number[]) =>
  xs.reduce((a, b) => a + b, 0) / xs.length;
