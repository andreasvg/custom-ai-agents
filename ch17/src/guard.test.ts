import assert from 'node:assert/strict';
import { test } from 'node:test';
import { delegationGuard, MAX_DELEGATIONS } from './guard.ts';

const start = (g: ReturnType<typeof delegationGuard>) =>
  g.onDelegationStart!({ primitiveId: 'bookings-agent' } as any);

test('the fifth delegation in one run is refused', async () => {
  const g = delegationGuard();
  for (let i = 0; i < MAX_DELEGATIONS; i++) {
    assert.equal((await start(g))?.proceed, true);
  }
  assert.equal((await start(g))?.proceed, false);
});

test('a new guard starts counting again', async () => {
  for (let run = 0; run < 2; run++) {
    assert.equal((await start(delegationGuard()))?.proceed, true);
  }
});

test('a specialist that ran out of steps gives a curated result', async () => {
  const g = delegationGuard();
  const out = await g.onDelegationComplete!({
    primitiveId: 'policy-agent',
    success: true,
    result: { finishReason: 'tool-calls' },
  } as any);
  assert.equal(out?.resultText, 'The specialist could not finish.');
});
