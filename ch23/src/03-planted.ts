import { checkFaithful } from './faithful.ts';
import { Notebook } from './notebook.ts';
import type { Draft } from './write.ts';

// A tiny notebook and statements with one planted error each.
const book = new Notebook();
const page = {
  url: 'https://fleetnews.example/2026/lift-running-costs',
  title: 'What a scissor lift really costs per day',
  published: '2026-06-20',
  text: 'Electric scissor lifts cost about 12% more to buy than diesel. ' +
    'Battery packs are the largest single repair item.',
};
book.add(page, 0, [
  { claim: 'Electric costs 12% more to buy.',
    quote: 'cost about 12% more to buy than diesel' },
  { claim: 'Battery packs are the biggest repair item.',
    quote: 'Battery packs are the largest single repair item' },
]);
const statements = [
  ['faithful', 'Electric lifts cost about 12% more to buy.', [1]],
  ['wrong number', 'Electric lifts cost about 21% more to buy.', [1]],
  ['extra claim', 'Battery packs are the largest repair item and ' +
    'last about five years.', [2]],
  ['wrong direction', 'Electric lifts cost 12% less to buy.', [1]],
] as const;
const draft: Draft = {
  title: 't',
  gaps: [],
  sections: [{
    heading: 'h',
    statements: statements.map(([, text, ids]) => ({
      text, noteIds: [...ids],
    })),
  }],
};
const flagged = await checkFaithful(draft, book);
statements.forEach(([label], j) =>
  console.log(label.padEnd(16),
    flagged.some((f) => f.statement === j) ? 'flagged' : 'passed'));
