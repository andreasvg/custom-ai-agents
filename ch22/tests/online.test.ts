import { describe, expect, it } from 'vitest';
import { decide } from '../evals/decide.ts';
import { pair, signTest } from '../evals/paired.ts';
import { driftReport } from '../src/online/drift.ts';
import { bucket, plan } from '../src/online/rollout.ts';

describe('sign test', () => {
  it('cannot separate one loss from one gain', () => {
    expect(signTest(1, 1)).toBe(1);
  });
  it('separates a lopsided split', () => {
    expect(signTest(0, 8)).toBeCloseTo(0.0078, 4);
  });
});

describe('pair', () => {
  const cases = ['a', 'b', 'c'].map((id) => ({
    id, category: 'booking', urgency: 'normal', abstain: false,
    split: 'dev', tags: [], text: '',
  })) as any[];
  const rec = (right: string[]) =>
    cases.map((c) => ({
      caseId: c.id, run: 0, status: 'classified', calls: [],
      category: right.includes(c.id) ? 'booking' : 'other',
    })) as any[];
  it('lists the cases that flipped each way', () => {
    const p = pair(rec(['a', 'b']), rec(['b', 'c']), cases);
    expect(p.regressed.map((c) => c.id)).toEqual(['a']);
    expect(p.fixed.map((c) => c.id)).toEqual(['c']);
  });
});

describe('rollout', () => {
  it('puts a message in the same bucket every time', () => {
    expect(bucket('m-1')).toBe(bucket('m-1'));
  });
  it('sends about the canary share to the candidate', () => {
    const ids = Array.from({ length: 2000 }, (_, i) => `m-${i}`);
    const served = ids.filter(
      (id) => plan(id, { canaryPercent: 10, shadow: true }).served ===
        'candidate',
    );
    expect(served.length / ids.length).toBeGreaterThan(0.07);
    expect(served.length / ids.length).toBeLessThan(0.13);
  });
  it('never shadows a message the candidate already serves', () => {
    for (let i = 0; i < 200; i++) {
      const p = plan(`m-${i}`, { canaryPercent: 50, shadow: true });
      expect(p.served === 'candidate' && p.shadow).toBe(false);
    }
  });
});

describe('drift', () => {
  const accepted = { identity: 'x', snapshot: 's1', right: 34, cases: 38 };
  it('names a moved snapshot', () => {
    const alerts = driftReport(accepted, { ...accepted, snapshot: 's2' });
    expect(alerts[0]).toMatch(/alias moved: s1 -> s2/);
  });
  it('stays quiet on noise', () => {
    expect(driftReport(accepted, { ...accepted, right: 32 })).toEqual([]);
  });
  it('fires on a drop noise cannot explain', () => {
    expect(driftReport(accepted, { ...accepted, right: 15 })).toHaveLength(1);
  });
});

describe('decide', () => {
  const m = (count: number) =>
    ({ badAuto: { count, of: 100 } }) as any;
  const run = (count: number, instructions = 'i') =>
    ({ metrics: m(count), dataset: 'd', instructions });
  it('passes an equal candidate', () => {
    expect(decide(run(5), run(5), [])).toEqual([]);
  });
  it('blocks a lost protected case', () => {
    const lost = [{ id: 'injection', tags: ['adversarial'] }];
    expect(decide(run(5), run(5), lost)).toHaveLength(1);
  });
  it('blocks more bad automatic routes than the tolerance', () => {
    expect(decide(run(5), run(9), [])).toHaveLength(1);
  });
  it('blocks a change that is not model-only', () => {
    expect(decide(run(5), run(5, 'j'), [])).toHaveLength(1);
  });
});
