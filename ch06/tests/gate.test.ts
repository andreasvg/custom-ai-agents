import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadDataset } from '../evals/dataset.ts';
import { checkGate } from '../evals/gate.ts';
import type { Thresholds } from '../evals/gate.ts';
import { score } from '../evals/score.ts';
import type { ResultsFile } from '../evals/types.ts';

// Two stored runs: Chapter 5's wording, and the shipped wording.
const load = (name: string): ResultsFile =>
  JSON.parse(readFileSync(`tests/fixtures/${name}.json`, 'utf8'));
const thresholds: Thresholds = JSON.parse(
  readFileSync('evals/thresholds.json', 'utf8'),
);
const dataset = loadDataset();
const gate = (file: ResultsFile, instructionsHash = file.instructionsHash) =>
  checkGate(file, score(file.records, dataset.cases), thresholds, {
    datasetHash: dataset.hash,
    instructionsHash,
  });

describe('the CI gate', () => {
  const now = load('current-all-r5');

  it('passes the run we accepted', () => {
    expect(gate(now)).toEqual([]);
  });

  it('blocks the older wording on several counts', () => {
    const fails = gate(load('ch05-all-r5'));
    expect(fails.length).toBeGreaterThanOrEqual(3);
  });

  it('refuses evidence about different instructions', () => {
    expect(gate(now, 'something-else')).toEqual([
      'results are for different instructions than we ship',
    ]);
  });

  it('refuses a silent change of model snapshot', () => {
    const moved = { ...now, modelsSeen: ['gpt-5.4-mini-2026-06-01'] };
    expect(gate(moved)[0]).toContain('is not gpt-5.4-mini-2026-03-17');
  });

  it('refuses a run that spent more than its budget', () => {
    expect(gate({ ...now, inputTokens: 300_000 })).toEqual([
      'input tokens over budget',
    ]);
  });
});
