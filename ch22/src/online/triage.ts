import { run } from './arm.ts';
import { plan } from './rollout.ts';
import type { Rollout } from './rollout.ts';

// The caller gets the served answer as soon as it exists. A shadow
// run can be slow or fail; it must never reach the caller.
export async function triage(
  messageId: string,
  text: string,
  rollout: Rollout,
) {
  const p = plan(messageId, rollout);
  const shadowDone = p.shadow
    ? run(messageId, text, 'candidate', 'shadow').then(
        () => undefined,
        (e) => console.error('shadow failed', messageId, String(e)),
      )
    : Promise.resolve();
  const served = await run(messageId, text, p.served, 'served');
  return { served, shadowDone };
}
