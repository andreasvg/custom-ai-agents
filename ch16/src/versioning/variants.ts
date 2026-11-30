import { Mastra } from '@mastra/core/mastra';
import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { explainer } from '../agents.ts';
import { claimSchema } from '../claims.ts';
import { store } from '../store.ts';
import {
  autoApprove,
  managerApproval,
  needsPerson,
  ruleDecides,
} from '../workflows/approval.ts';
import {
  assess,
  assessmentSchema,
  checkBooking,
  checkWaiver,
} from '../workflows/checks.ts';
import { draftExplanation, draftedSchema } from '../workflows/explain.ts';
import { outcomeSchema, settle } from '../workflows/settle.ts';

// A step that was added to the definition after runs had started.
const fraudCheck = createStep({
  id: 'fraud-check',
  inputSchema: assessmentSchema,
  outputSchema: assessmentSchema,
  execute: async ({ inputData }) => inputData,
});

// The same approval step under a new id.
const directorApproval = createStep({
  ...managerApproval,
  id: 'director-approval',
});

// The same approval step, but its input now needs a field that
// runs started earlier never stored.
const strictApproval = createStep({
  ...managerApproval,
  inputSchema: draftedSchema.extend({ riskScore: z.number() }),
}) as unknown as typeof managerApproval;

// The same approval step with an edited body.
const editedApproval = createStep({
  ...managerApproval,
  execute: async (context) => {
    const result: any = await managerApproval.execute(context);
    return result.approved
      ? { ...result, decidedBy: `${result.decidedBy} (v2 code)` }
      : result;
  },
}) as unknown as typeof managerApproval;

// A step added after everything that had already run.
const archive = createStep({
  id: 'archive',
  inputSchema: outcomeSchema,
  outputSchema: outcomeSchema,
  execute: async ({ inputData }) => ({
    ...inputData,
    decidedBy: `${inputData.decidedBy} (archived)`,
  }),
});

export type Variant =
  | 'insert-step'
  | 'append-step'
  | 'rename-step'
  | 'new-field'
  | 'edited-body';

function build(variant: Variant) {
  const head = createWorkflow({
    id: 'damage-charge',
    inputSchema: claimSchema,
    outputSchema: outcomeSchema,
  })
    .parallel([checkBooking, checkWaiver])
    .then(assess);
  const mid = variant === 'insert-step' ? head.then(fraudCheck) : head;
  const approval =
    variant === 'rename-step' ? directorApproval
    : variant === 'new-field' ? strictApproval
    : variant === 'edited-body' ? editedApproval
    : managerApproval;
  const tail = mid
    .then(draftExplanation)
    .branch([
      [needsPerson, approval],
      [ruleDecides, autoApprove],
    ])
    .then(settle);
  return variant === 'append-step'
    ? tail.then(archive).commit()
    : tail.commit();
}

export const mastraFor = (variant: Variant) =>
  new Mastra({
    agents: { explainer },
    workflows: { damageCharge: build(variant) as any },
    storage: store,
  });
