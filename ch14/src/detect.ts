import type { StepResult, StopCondition, ToolSet } from 'ai';

type Steps = Array<StepResult<ToolSet, any>>;

// Key order in the model's JSON can vary, so compare a sorted form.
const canon = (value: unknown): string =>
  JSON.stringify(value, (_key, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort())
      : v,
  );

const callKeys = (steps: Steps) =>
  steps.flatMap((s) =>
    s.toolCalls.map((c) => `${c.toolName} ${canon(c.input)}`),
  );

const resultKeys = (step: StepResult<ToolSet, any>) =>
  step.content.flatMap((part) =>
    part.type === 'tool-result'
      ? [canon(part.output)]
      : part.type === 'tool-error'
        ? [String(part.error)]
        : [],
  );

/** Why the loop looks stuck, or undefined if it does not. */
export function diagnoseLoop(steps: Steps): string | undefined {
  const keys = callKeys(steps);

  // Oscillation: A, B, A, B.
  const [a, b, c, d] = keys.slice(-4);
  if (keys.length >= 4 && a === c && b === d && a !== b) {
    return `oscillating between ${a} and ${b}`;
  }

  // The same call three times, whatever came between.
  for (const key of new Set(keys)) {
    if (keys.filter((k) => k === key).length >= 3) {
      return `repeated call: ${key}`;
    }
  }

  // Three steps in a row that returned nothing we had not seen.
  const seen = new Set<string>();
  let stale = 0;
  for (const step of steps) {
    const results = resultKeys(step);
    const isStale =
      results.length > 0 && results.every((r) => seen.has(r));
    stale = isStale ? stale + 1 : 0;
    results.forEach((r) => seen.add(r));
  }
  if (stale >= 3) return 'no progress: results repeat';
  return undefined;
}

export const loopDetected: StopCondition<any, any> = ({ steps }) =>
  diagnoseLoop(steps) !== undefined;
