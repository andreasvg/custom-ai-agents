import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assemble } from './assemble.ts';

test('whole items are kept in order until the budget is spent', () => {
  const items = ['a'.repeat(40), 'b'.repeat(40), 'c'.repeat(40)];
  const { instructions, rows } = assemble(
    'BASE', [{ name: 'notes', items, budget: 25 }], []);
  assert.match(instructions, /^BASE\n\n<notes>/);
  assert.ok(instructions.includes('a'.repeat(40)));
  assert.ok(instructions.includes('b'.repeat(40)));
  assert.ok(!instructions.includes('c'));
  assert.deepEqual(rows[0], { name: 'notes', tokens: 20, dropped: 1 });
});

test('an empty block adds nothing to the prompt', () => {
  const { instructions } = assemble(
    'BASE', [{ name: 'notes', items: [], budget: 100 }], []);
  assert.equal(instructions, 'BASE');
});

test('blocks appear in the order given', () => {
  const { instructions } = assemble('B', [
    { name: 'stable', items: ['x'], budget: 10 },
    { name: 'volatile', items: ['y'], budget: 10 },
  ], []);
  assert.ok(instructions.indexOf('stable') <
    instructions.indexOf('volatile'));
});
