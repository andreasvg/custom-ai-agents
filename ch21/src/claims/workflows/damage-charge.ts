import { createWorkflow } from '@mastra/core/workflows';
import { claimSchema } from '../claims.ts';
import {
  autoApprove,
  managerApproval,
  needsPerson,
  ruleDecides,
} from './approval.ts';
import { assess, checkBooking, checkWaiver } from './checks.ts';
import { draftExplanation } from './explain.ts';
import { outcomeSchema, settle } from './settle.ts';

export const damageCharge = createWorkflow({
  id: 'damage-charge',
  inputSchema: claimSchema,
  outputSchema: outcomeSchema,
})
  .parallel([checkBooking, checkWaiver])
  .then(assess)
  .then(draftExplanation)
  .branch([
    [needsPerson, managerApproval],
    [ruleDecides, autoApprove],
  ])
  .then(settle)
  .commit();
