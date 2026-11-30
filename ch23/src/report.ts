import { Budget, type Limits } from './budget.ts';
import { checkStructure, removeFlagged } from './check.ts';
import { checkFaithful } from './faithful.ts';
import { plan, gather } from './research.ts';
import { render } from './render.ts';
import { write } from './write.ts';

export const defaultLimits: Limits = {
  searches: 10,
  reads: 10,
  tokens: 80_000,
};

export const question =
  'Should Pickle & Pulley add battery-electric scissor lifts for ' +
  'indoor event work? Cover purchase cost, running cost, safety, ' +
  'what a depot needs to charge them, customer demand, and resale ' +
  'value after five years.';

// plan -> gather -> write -> check -> render.
export async function produce(q = question, limits = defaultLimits) {
  const budget = new Budget(limits);
  const subs = await plan(q);
  const { book, stoppedBy } = await gather(q, subs, budget);
  const w = await write(q, subs, book.notes);
  budget.tokens += w.tokens;
  const found = [
    ...checkStructure(w.draft, book),
    ...(await checkFaithful(w.draft, book)),
  ];
  const clean = removeFlagged(w.draft, found);
  return {
    subs, book, stoppedBy, budget, draft: w.draft, found, clean,
    markdown: render(clean, book, '2026-11-30'),
  };
}
