import { createHash } from 'node:crypto';

export interface Rollout {
  canaryPercent: number; // 0-100: share of traffic the candidate serves
  shadow: boolean; // run the candidate on the rest, unseen
}

// The same message always lands in the same bucket, so a retry or a
// replay cannot flip it between models half-way through its life.
export function bucket(messageId: string): number {
  const hex = createHash('sha256').update(messageId).digest('hex');
  return parseInt(hex.slice(0, 8), 16) % 100;
}

export function plan(messageId: string, rollout: Rollout) {
  const canary = bucket(messageId) < rollout.canaryPercent;
  return {
    served: canary ? ('candidate' as const) : ('baseline' as const),
    shadow: !canary && rollout.shadow,
  };
}
