import { classifyEnquiry } from '../classify.ts';
import type { CallRecord } from '../classify.ts';
import { config } from '../config.ts';
import { costMicroUsd } from '../cost.ts';
import { pool } from '../db.ts';
import { identityOf } from '../identity.ts';
import { modelFor } from '../models.ts';

export type Arm = 'baseline' | 'candidate';
const modelId = (arm: Arm) =>
  arm === 'baseline' ? config.chatModel : config.candidateModel;

// Run one arm and record what it said. Recording is part of the call,
// so no answer exists that the comparison cannot see.
export async function run(
  messageId: string,
  text: string,
  arm: Arm,
  role: 'served' | 'shadow',
) {
  const calls: CallRecord[] = [];
  const started = Date.now();
  const result = await classifyEnquiry(text, {
    model: modelFor(modelId(arm)),
    onCall: (c) => calls.push(c),
  });
  const snapshot = calls[0]?.modelId ?? modelId(arm);
  const cost = calls.reduce(
    (n, c) => n + costMicroUsd(c.modelId, c.inputTokens, c.outputTokens),
    0,
  );
  await pool.query(
    `INSERT INTO triage_outcomes (message_id, role, arm, identity,
       snapshot, status, category, cost_micro_usd, latency_ms)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     ON CONFLICT (message_id, role) DO NOTHING`,
    [
      messageId, role, arm, identityOf(snapshot).id, snapshot,
      result.status, result.classification?.category ?? null,
      cost, Date.now() - started,
    ],
  );
  return result;
}
