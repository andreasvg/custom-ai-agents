import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bookingsAgent, policyAgent, triageAgent } from './agents.ts';
import { sections } from './data/policies.ts';
import { supervisor } from './supervisor.ts';
import { directSupervisor, holdsAgent } from './variants.ts';

const names = async (agent: { listTools(): Promise<object> }) =>
  Object.keys(await agent.listTools()).sort();

test('each specialist has exactly its allowed tools', async () => {
  assert.deepEqual(await names(triageAgent), []);
  assert.deepEqual(await names(policyAgent), ['searchPolicy']);
  assert.deepEqual(await names(bookingsAgent), [
    'checkAvailability',
    'getCustomer',
    'lookupBooking',
  ]);
});

test('only the holds specialist writes, and it needs approval', async () => {
  const tools: any = await holdsAgent.listTools();
  assert.ok(tools.placeHold.requireApproval);
  for (const a of [bookingsAgent, policyAgent, supervisor]) {
    assert.ok(!(await names(a)).includes('placeHold'));
  }
});

test('only the supervisor can hand over', async () => {
  assert.deepEqual(await names(supervisor), ['handOver']);
  assert.deepEqual(await names(directSupervisor), ['handOver']);
  for (const a of [bookingsAgent, policyAgent, holdsAgent]) {
    assert.ok(!(await names(a)).includes('handOver'));
  }
});

test('the policy index holds no staff or superseded text', () => {
  const docs = new Set(sections.map((s) => s.docId));
  assert.ok(docs.has('deposits'));
  assert.ok(!docs.has('staff-depot-notes'));
  assert.ok(!docs.has('deposits-2025'));
});
