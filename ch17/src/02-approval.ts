import { holds } from './data/fixture.ts';
import { mastra } from './mastra.ts';

const agent = mastra.getAgent('holdSupervisor');

const first = await agent.generate(
  'Please hold 1 scissor lift at Leeds from 2026-12-19 to 2026-12-21.',
  { maxSteps: 12 },
);
// The hold is requested by the specialist, but the pause reaches us.
const wait = first.suspendPayload;
console.log(first.finishReason, wait?.toolName, wait?.delegatedToolName);
console.log(wait?.suspendPayload?.args);
console.log('holds before approval:', holds.length);

// A person approves: the same run carries on from where it stopped.
const second = await agent.approveToolCallGenerate({
  runId: first.runId!,
  maxSteps: 12,
});
console.log(second.finishReason, 'holds after:', holds.length);
console.log(second.text);
