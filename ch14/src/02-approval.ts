import { holdAgent } from './agents.ts';

const result = await holdAgent.generate(
  'Please hold 1 scissor lift at Leeds from 2026-12-19 to 2026-12-21.',
);
// The tool did not run: the call is waiting for a decision.
console.log(result.finishReason, result.suspendPayload?.toolName);
console.log(result.suspendPayload?.args);
