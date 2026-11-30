import type { Hit } from './search.ts';

// Reciprocal rank fusion: each list gives a chunk 1 / (k + rank).
// Only positions count, never scores. 60 is a common default.
export function rrf(lists: Hit[][], k = 60): Hit[] {
  const total = new Map<number, { hit: Hit; score: number }>();
  for (const list of lists) {
    list.forEach((hit, i) => {
      const entry = total.get(hit.id) ?? { hit, score: 0 };
      entry.score += 1 / (k + i + 1);
      total.set(hit.id, entry);
    });
  }
  return [...total.values()]
    .sort((a, b) => b.score - a.score || a.hit.id - b.hit.id)
    .map(({ hit, score }) => ({ ...hit, score }));
}
