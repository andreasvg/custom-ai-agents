import type { Filters } from './filters.ts';
import { textSearch } from './fulltext.ts';
import { rrf } from './fuse.ts';
import { type Hit, search } from './search.ts';

// Candidates from each ranking, fused. `depth` is how far down each
// list we look: a chunk ranked 20th by one method and 2nd by the
// other should still be found.
export async function hybridSearch(
  question: string,
  filters: Filters,
  k = 3,
  depth = 20,
): Promise<Hit[]> {
  const [byVector, byText] = await Promise.all([
    search(question, filters, depth),
    textSearch(question, filters, depth),
  ]);
  return rrf([byVector, byText]).slice(0, k);
}
