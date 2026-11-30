import type { StopCondition } from 'ai';

/** Stop once the whole run has used this many tokens. */
export const tokenBudget =
  (maxTokens: number): StopCondition<any, any> =>
  ({ steps }) =>
    steps.reduce((sum, s) => sum + (s.usage.totalTokens ?? 0), 0) >=
    maxTokens;
