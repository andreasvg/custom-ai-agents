import type { CallRecord } from '../src/classify.ts';
import type { Category } from '../src/schema.ts';

// One classification of one case, as stored in a results file.
export interface RunRecord {
  caseId: string;
  run: number;
  status: 'classified' | 'needs_person';
  reason?: string;
  category?: Category;
  urgency?: string;
  confidence?: number;
  rationale?: string;
  calls: CallRecord[];
}

// A results file: everything needed to reproduce, compare or gate a run.
export interface ResultsFile {
  startedAt: string;
  label: string;
  variant: string;
  requestedModel: string;
  modelsSeen: string[]; // snapshots that actually answered
  identity: string; // snapshot + instructions + schema, hashed
  datasetVersion: string;
  datasetHash: string;
  instructionsHash: string;
  runsPerCase: number;
  split: string;
  liveCalls: number; // calls made now, excluding cache hits
  cacheHits: number;
  inputTokens: number;
  outputTokens: number;
  records: RunRecord[];
}
