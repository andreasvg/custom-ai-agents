import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ModelMessage } from 'ai';
import { stubUsedResults } from './prune.ts';

const result = (toolName: string, value: string): ModelMessage => ({
  role: 'tool',
  content: [{ type: 'tool-result', toolCallId: toolName, toolName,
    output: { type: 'text', value } }],
});
const call = (toolName: string): ModelMessage => ({
  role: 'assistant',
  content: [{ type: 'tool-call', toolCallId: toolName, toolName,
    input: {} }],
});
const tools = new Set(['listBookings']);
const text = (m?: ModelMessage) => JSON.stringify(m);

test('a result the model has not acted on yet is kept', () => {
  const m: ModelMessage[] = [
    { role: 'user', content: 'hi' }, call('listBookings'),
    result('listBookings', 'ROWS'),
  ];
  assert.match(text(stubUsedResults(m, tools)[2]), /ROWS/);
});

test('a used result is replaced; other tools are untouched', () => {
  const m: ModelMessage[] = [
    { role: 'user', content: 'hi' }, call('listBookings'),
    result('listBookings', 'ROWS'), call('check'),
    result('check', 'FREE'),
  ];
  const out = stubUsedResults(m, tools);
  assert.doesNotMatch(text(out[2]), /ROWS/);
  assert.match(text(out[2]), /removed after use/);
  assert.match(text(out[4]), /FREE/);
});
