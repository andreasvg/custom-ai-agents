import { describe, expect, it } from 'vitest';
import { classifyEnquiry } from '../src/classify.ts';
import { enquiry, good, reply, scripted } from './scripted.ts';

const unknownRef = {
  entities: { ...good.entities, bookingRefs: ['PPH-99999'] },
};

// Checks run in a fixed order: rules, then "other", then confidence.
// Each case below has several things wrong; the first check names it.
describe('abstain decision order', () => {
  it.each([
    ['rule failure beats the rest', 'failed_checks',
      { ...unknownRef, category: 'other', confidence: 0.1 }],
    ['"other" beats low confidence', 'unclassifiable',
      { category: 'other', confidence: 0.1 }],
    ['low confidence alone', 'low_confidence', { confidence: 0.69 }],
  ] as const)('%s', async (_name, reason, changes) => {
    const model = scripted(reply(changes as object));
    const result = await classifyEnquiry(enquiry, { model });
    expect(result).toMatchObject({ status: 'needs_person', reason });
  });

  it('accepts a confidence equal to the threshold', async () => {
    const model = scripted(reply({ confidence: 0.7 }));
    const result = await classifyEnquiry(enquiry, { model });
    expect(result.status).toBe('classified');
  });

  it('lets the caller move the threshold', async () => {
    const model = scripted(reply({ confidence: 0.9 }));
    const result = await classifyEnquiry(enquiry, {
      model,
      confidenceThreshold: 0.95,
    });
    expect(result).toMatchObject({ reason: 'low_confidence' });
  });
});
