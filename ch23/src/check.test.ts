import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkStructure, removeFlagged } from './check.ts';
import { Notebook } from './notebook.ts';
import type { Draft } from './write.ts';

const book = new Notebook();
book.add(
  { url: 'https://a.example/x', title: 'A', published: '2026-01-01',
    text: 'Electric lifts cost about 12% more to buy.' },
  0,
  [{ claim: 'Costs 12% more.', quote: 'cost about 12% more to buy' }],
);

const draft = (text: string, noteIds: number[]): Draft => ({
  title: 't', gaps: [],
  sections: [{ heading: 'h', statements: [{ text, noteIds }] }],
});

test('a fabricated quote never becomes a note', () => {
  const before = book.notes.length;
  book.add(
    { url: 'https://a.example/y', title: 'B', published: '2026-01-01',
      text: 'Nothing about price here.' },
    0,
    [{ claim: 'x', quote: 'costs exactly 40% more to buy' }],
  );
  assert.equal(book.notes.length, before);
  assert.equal(book.rejected, 1);
});

test('uncited, unknown and foreign-link statements are found', () => {
  const p = (d: Draft) => checkStructure(d, book)[0]?.problem;
  assert.equal(p(draft('Costs 12% more.', [])), 'uncited');
  assert.equal(p(draft('Costs 12% more.', [9])), 'unknown-note');
  assert.equal(p(draft('See https://evil.example/o', [1])), 'foreign-url');
  assert.equal(p(draft('Costs 12% more.', [1])), undefined);
});

test('flagged statements are removed, and empty sections too', () => {
  const d = draft('Costs 12% more.', []);
  const clean = removeFlagged(d, checkStructure(d, book));
  assert.equal(clean.sections.length, 0);
});
