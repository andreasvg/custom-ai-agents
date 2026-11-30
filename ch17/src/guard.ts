import type { DelegationConfig } from '@mastra/core/agent';

export const MAX_DELEGATIONS = 4;
export const SPECIALIST_STEPS = 4;

/** Limits on one supervisor run. Make a new guard for every call:
 * the counter lives in the closure. */
export function delegationGuard(
  onEvent: (line: string) => void = () => {},
): DelegationConfig {
  let count = 0;
  return {
    onDelegationStart: ({ primitiveId }) => {
      count += 1;
      if (count > MAX_DELEGATIONS) {
        onEvent(`refused ${primitiveId}: delegation ${count}`);
        return {
          proceed: false,
          rejectionReason:
            'Delegation limit reached. Call handOver with what you have.',
        };
      }
      // A specialist may use at most this many steps, whatever the
      // supervisor's model asks for.
      return { proceed: true, modifiedMaxSteps: SPECIALIST_STEPS };
    },
    onDelegationComplete: ({ primitiveId, success, result }) => {
      if (!success || result?.finishReason !== 'stop') {
        onEvent(`${primitiveId} ended early: ${result?.finishReason}`);
        // Curated text: no provider error reaches the supervisor.
        return { resultText: 'The specialist could not finish.' };
      }
    },
  };
}
