import { visibleTo } from './access.ts';
import type { Filters } from './filters.ts';

// The one place that turns Filters into SQL, shared by every search.
// `first` is the number of the first placeholder.
export function filterSql(filters: Filters, first: number) {
  const n = (i: number) => `$${first + i}`;
  const asOf = filters.asOf ?? new Date().toISOString().slice(0, 10);
  return {
    sql: `access = ANY(${n(0)})
      AND effective_from <= ${n(1)}::date
      AND (superseded_on IS NULL OR superseded_on > ${n(1)}::date)
      AND (${n(2)}::text IS NULL OR depot = ${n(2)} OR depot IS NULL)
      AND (${n(3)}::text IS NULL OR doc_type = ${n(3)})`,
    params: [
      visibleTo[filters.audience],
      asOf,
      filters.depot ?? null,
      filters.docType ?? null,
    ],
  };
}
