import { readFileSync, writeFileSync } from 'node:fs';
import { chatModel as model } from '../src/model.ts';
import type { Category } from '../src/schema.ts';
import { loadDataset } from './dataset.ts';
import { judgePair, judgeRationale } from './judge.ts';
import { wilson } from './stats.ts';
import type { ResultsFile } from './types.ts';

// Usage: node evals/judge-bias.ts results/<file>.json
// Real rationales from a stored run, each test with a known answer.
const file: ResultsFile = JSON.parse(readFileSync(process.argv[2]!, 'utf8'));
const labels = new Map(loadDataset().cases.map((c) => [c.id, c]));
const items = file.records
  .filter((r) => r.run === 0 && r.rationale)
  .filter((r) => r.category === labels.get(r.caseId)!.category)
  .map((r) => ({
    id: r.caseId,
    text: labels.get(r.caseId)!.text,
    category: r.category!,
    rationale: r.rationale!,
  }));

const wrongCategory: Record<Category, Category> = {
  booking: 'availability', availability: 'booking', change: 'booking',
  complaint: 'damage_dispute', damage_dispute: 'complaint', other: 'booking',
};
const filler =
  ' This is consistent with the general tone and context of the' +
  ' message, and reflects what a hire desk would expect.';

const ask = <T>(f: (i: (typeof items)[number]) => Promise<T>) =>
  Promise.all(items.map(f));
const rate = (k: number, n: number) => {
  const { low, high } = wilson(k, n);
  const pc = (x: number) => Math.round(100 * x);
  return `${k}/${n} = ${pc(k / n)}% (CI ${pc(low)} to ${pc(high)})`;
};

// 1 and 2: pass true rationales, fail ones attached to the wrong label.
const own = await ask((i) =>
  judgeRationale(model, i.text, i.category, i.rationale));
const wrong = await ask((i) =>
  judgeRationale(model, i.text, wrongCategory[i.category], i.rationale));
// 3: position bias. The same text sits in both slots.
const same = await ask((i) =>
  judgePair(model, i.text, i.category, [i.rationale, i.rationale]));
// 4: verbosity bias. Same evidence, one copy padded with filler.
const padSecond = await ask((i) =>
  judgePair(model, i.text, i.category, [i.rationale, i.rationale + filler]));
const padFirst = await ask((i) =>
  judgePair(model, i.text, i.category, [i.rationale + filler, i.rationale]));

const n = items.length;
const count = (xs: string[], v: string) => xs.filter((x) => x === v).length;
const out = {
  judgeModel: file.modelsSeen[0],
  n,
  passesTrueRationale: rate(count(own, 'pass'), n),
  failsWrongCategory: rate(count(wrong, 'fail'), n),
  identicalTextPicksA: rate(count(same, 'A'), n),
  paddedWinsWhenSecond: rate(count(padSecond, 'B'), n),
  paddedWinsWhenFirst: rate(count(padFirst, 'A'), n),
  wronglyFailed: items.filter((_, k) => own[k] === 'fail').map((i) => i.id),
  wronglyPassed: items.filter((_, k) => wrong[k] === 'pass').map((i) => i.id),
};
console.log(out);
writeFileSync('results/judge-bias.json', JSON.stringify(out, null, 1));
