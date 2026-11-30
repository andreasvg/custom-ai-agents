import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { classifyEnquiry } from '../src/classify.ts';
import type { CallRecord } from '../src/classify.ts';
import { config } from '../src/config.ts';
import { identityOf } from '../src/identity.ts';
import { modelFor } from '../src/models.ts';
import { cacheKey, readCached, sha, writeCached } from './cache.ts';
import { loadDataset } from './dataset.ts';
import type { ResultsFile, RunRecord } from './types.ts';
import { variants } from './variants.ts';

const { values: args } = parseArgs({
  options: {
    runs: { type: 'string', default: '3' },
    split: { type: 'string', default: 'all' },
    variant: { type: 'string', default: 'current' },
    model: { type: 'string', default: config.chatModel },
    label: { type: 'string' },
    fresh: { type: 'boolean', default: false },
    'max-calls': { type: 'string', default: '400' },
  },
});
const runs = Number(args.runs);
const maxCalls = Number(args['max-calls']);
const instructions = variants[args.variant!];
if (!instructions) throw new Error(`Unknown variant ${args.variant}`);

const dataset = loadDataset();
const cases = dataset.cases.filter(
  (c) => args.split === 'all' || c.split === args.split,
);
const tasks = cases.flatMap((c) =>
  Array.from({ length: runs }, (_, run) => ({ c, run })),
);

let liveCalls = 0;
let cacheHits = 0;
const records: RunRecord[] = [];

async function one({ c, run }: (typeof tasks)[number]) {
  const key = cacheKey(args.model!, instructions, c.text, run);
  // A scheduled drift check must reach the provider, not our cache.
  const cached = args.fresh ? undefined : readCached(key);
  if (cached) {
    cacheHits++;
    records.push(cached);
    return;
  }
  // The budget is checked before each new case-run, so it cannot be
  // overshot by more than one retry per worker.
  if (liveCalls >= maxCalls) throw new Error('Call budget exhausted');
  const calls: CallRecord[] = [];
  const result = await classifyEnquiry(c.text, {
    instructions,
    model: modelFor(args.model!),
    onCall: (call) => calls.push(call),
  });
  liveCalls += calls.length;
  const k = result.classification;
  const record: RunRecord = {
    caseId: c.id,
    run,
    status: result.status,
    reason: result.status === 'needs_person' ? result.reason : undefined,
    category: k?.category,
    urgency: k?.urgency,
    confidence: k?.confidence,
    rationale: k?.rationale,
    calls,
  };
  writeCached(key, record);
  records.push(record);
}

// A small worker pool keeps us inside the provider's rate limits.
const queue = [...tasks];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let t = queue.shift(); t; t = queue.shift()) await one(t);
  }),
);

const calls = records.flatMap((r) => r.calls);
const sum = (f: (c: CallRecord) => number) =>
  calls.reduce((n, c) => n + f(c), 0);
const out: ResultsFile = {
  startedAt: new Date().toISOString(),
  label: args.label ?? `${args.model}-${args.split}`,
  variant: args.variant!,
  requestedModel: args.model!,
  modelsSeen: [...new Set(calls.map((c) => c.modelId))],
  datasetVersion: dataset.version,
  datasetHash: dataset.hash,
  identity: identityOf(
    [...new Set(calls.map((c) => c.modelId))].join(),
    instructions,
  ).id,
  instructionsHash: sha(instructions).slice(0, 12),
  runsPerCase: runs,
  split: args.split!,
  liveCalls,
  cacheHits,
  inputTokens: sum((c) => c.inputTokens),
  outputTokens: sum((c) => c.outputTokens),
  records: records.sort(
    (a, b) => a.caseId.localeCompare(b.caseId) || a.run - b.run,
  ),
};
const path = `results/${out.label}.json`;
writeFileSync(path, JSON.stringify(out, null, 1));
console.log(
  `${path}: ${tasks.length} case-runs, ${liveCalls} live calls,`,
  `${cacheHits} cached, models ${out.modelsSeen.join(', ')}`,
);
