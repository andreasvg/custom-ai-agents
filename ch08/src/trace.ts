import type { StepResult, ToolSet } from 'ai';

/** One JSON line per step: the raw material for observability. */
export function traceStep(
  step: StepResult<ToolSet, any>,
  n = step.stepNumber + 1,
): void {
  console.log(
    JSON.stringify({
      step: n,
      finish: step.finishReason,
      calls: step.toolCalls.map((c) => [c.toolName, c.input]),
      inTokens: step.usage.inputTokens,
      outTokens: step.usage.outputTokens,
      ms: Math.round(step.performance.stepTimeMs),
    }),
  );
}
