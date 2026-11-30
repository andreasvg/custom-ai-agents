import { describe, expect, it } from 'vitest';
import { classifyEnquiry } from '../src/classify.ts';
import { enquiry, reply, scripted } from './scripted.ts';

describe('retry and repair', () => {
  it('retries once and says why the first reply failed', async () => {
    const model = scripted('Sure! Here is the JSON.', reply({}));
    const result = await classifyEnquiry(enquiry, { model });

    expect(result.status).toBe('classified');
    expect(model.doGenerateCalls).toHaveLength(2);
    const second = JSON.stringify(model.doGenerateCalls[1]!.prompt);
    expect(second).toContain('Your previous reply was rejected');
  });

  it('abstains when every attempt is cut off', async () => {
    const cut = { text: '{"rationale": "Asks', finish: 'length' } as const;
    const model = scripted(cut, cut);
    const result = await classifyEnquiry(enquiry, { model });

    expect(result).toMatchObject({ reason: 'invalid_output' });
    expect(model.doGenerateCalls).toHaveLength(2);
  });

  it('honours maxAttempts', async () => {
    const model = scripted('nope', reply({}));
    await classifyEnquiry(enquiry, { model, maxAttempts: 1 });
    expect(model.doGenerateCalls).toHaveLength(1);
  });

  it('rejects a category outside the enum', async () => {
    const bad = reply({ category: 'refund' as never });
    const result = await classifyEnquiry(enquiry, {
      model: scripted(bad, bad),
    });
    expect(result).toMatchObject({ reason: 'invalid_output' });
  });
});
