import { describe, expect, it } from 'vitest';
import type { Case } from '../evals/dataset.ts';
import { score } from '../evals/score.ts';
import type { RunRecord } from '../evals/types.ts';

const label = (id: string, category: Case['category'], abstain = false) =>
  ({ id, text: '', category, urgency: 'normal', abstain, split: 'dev', tags: [] }) satisfies Case;
const cases = [label('a', 'booking'), label('b', 'change'), label('c', 'other', true)];

const rec = (
  caseId: string, run: number, category: Case['category'] | undefined,
  status: RunRecord['status'] = 'classified', confidence = 0.9,
): RunRecord => ({ caseId, run, status, category, urgency: 'normal', confidence, calls: [] });

describe('score', () => {
  const records = [
    rec('a', 0, 'booking'), rec('a', 1, 'booking'),
    rec('b', 0, 'change'), rec('b', 1, 'booking'), // flaky
    rec('c', 0, 'other', 'needs_person', 0.6), rec('c', 1, 'booking', 'classified', 0.95), // missed abstain
  ];
  const m = score(records, cases);

  it('counts accuracy per run and stability per case', () => {
    expect(m.perRun.mean).toBeCloseTo(2 / 3);
    expect(m.perRun.max).toBeCloseTo(1);
    expect(m.perRun.min).toBeCloseTo(1 / 3);
    expect(m.caseLevel).toMatchObject({ stableRight: 1, stableWrong: 0, flaky: 2 });
  });
  it('builds the confusion matrix from pooled runs', () => {
    expect(m.confusion.change).toEqual({ change: 1, booking: 1 });
  });
  it('treats "needs a person" as the positive class', () => {
    expect(m.abstain).toMatchObject({ tp: 1, fp: 0, fn: 1, precision: 1, recall: 0.5 });
  });
  it('counts wrong or should-have-abstained automatic routes', () => {
    expect(m.badAuto).toEqual({ count: 2, of: 5 });
  });
  it('counts a missing classification as wrong', () => {
    const none = score([rec('a', 0, undefined, 'needs_person')], cases);
    expect(none.confusion.booking).toEqual({ none: 1 });
  });
});
