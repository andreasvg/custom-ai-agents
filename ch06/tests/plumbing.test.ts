import { describe, expect, it } from 'vitest';
import { classifyEnquiry } from '../src/classify.ts';
import { enquiry, reply, scripted } from './scripted.ts';

describe('plumbing', () => {
  it('does not swallow provider errors', async () => {
    const model = scripted();
    model.doGenerate = async () => {
      throw new Error('rate limited');
    };
    await expect(classifyEnquiry(enquiry, { model })).rejects.toThrow(
      'rate limited',
    );
  });

  it('reports snapshot and tokens for every call', async () => {
    const model = scripted('nope', reply({}));
    const calls: unknown[] = [];
    await classifyEnquiry(enquiry, {
      model,
      onCall: (call) => calls.push(call),
    });
    const one = { modelId: 'mock-snapshot-1', inputTokens: 10, outputTokens: 5 };
    expect(calls).toEqual([one, one]);
  });

  it('wraps the enquiry in tags and sends our instructions', async () => {
    const model = scripted(reply({}));
    await classifyEnquiry(enquiry, { model, instructions: 'TEST RULES' });
    const sent = JSON.stringify(model.doGenerateCalls[0]!.prompt);
    expect(sent).toContain('TEST RULES');
    expect(sent).toContain(`<enquiry>\\n${enquiry}\\n</enquiry>`);
  });
});
