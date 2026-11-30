import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { holds } from './data/fixture.ts';
import { checkAvailability } from './tools/check-availability.ts';
import { lookupBooking } from './tools/lookup-booking.ts';
import { placeHold } from './tools/place-hold.ts';

// Tools are plain functions, so no model is involved in these tests.
// `any` keeps the helper short; the assertions check the shapes.
const run = async (t: any, input: object): Promise<any> =>
  t.execute(input, { toolCallId: 'test', messages: [], context: {} });

const calder = { customerId: 'CUST-1042' };
const moorside = { customerId: 'CUST-3310' }; // account on hold

const dates = { from: '2026-12-15', to: '2026-12-18' };
const generators = { depot: 'Leeds', equipment: 'generator' };

beforeEach(() => {
  holds.length = 0;
});

test('another customer\'s booking looks like a missing one', async () => {
  const lookup = lookupBooking(calder);
  const theirs = await run(lookup, { reference: 'PPH-44120' });
  const missing = await run(lookup, { reference: 'PPH-99999' });
  assert.equal(theirs.found, false);
  assert.deepEqual(Object.keys(theirs), Object.keys(missing));
});

test('a hold reduces availability for later checks', async () => {
  const check = checkAvailability();
  const before = await run(check, { ...generators, ...dates });
  const hold = { ...generators, ...dates, quantity: 2 };
  await run(placeHold(calder), hold);
  const after = await run(check, { ...generators, ...dates });
  assert.equal(before.freeUnits, 5);
  assert.equal(after.freeUnits, 3);
});

test('placeHold refuses what policy forbids', async () => {
  const hold = { ...generators, ...dates, quantity: 1 };
  const tooLong = { ...hold, to: '2027-01-15' };
  const inThePast = { ...hold, from: '2026-12-01' };
  for (const input of [tooLong, inThePast]) {
    assert.equal((await run(placeHold(calder), input)).placed, false);
  }
  assert.equal((await run(placeHold(moorside), hold)).placed, false);
  assert.equal(holds.length, 0);
});

test('reversed dates come back as data, not an exception', async () => {
  const r = await run(checkAvailability(), {
    ...generators,
    from: '2026-12-18',
    to: '2026-12-15',
  });
  assert.equal(r.error, 'invalid_range');
});
