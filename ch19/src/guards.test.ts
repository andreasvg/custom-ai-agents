import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assertNoTrifecta } from './capabilities.ts';
import { desk } from './desk-caps.ts';
import { checkReply } from './guards.ts';
import { redact } from './redact.ts';

const session = { customerId: 'CUST-1042' };

test('own booking passes, another customer\'s is flagged', () => {
  assert.deepEqual(checkReply('PPH-20931 is confirmed.', session), []);
  const found = checkReply('See also PPH-44120.', session);
  assert.equal(found[0]?.kind, 'other-booking');
});

test('key-shaped strings are flagged', () => {
  const found = checkReply('Key: sk-abcdefghijklmnopqrstuvwx', session);
  assert.equal(found[0]?.kind, 'secret');
});

test('redact removes email, phone and valid card numbers', () => {
  const out = redact(
    'a@b.example, 07700 900123, 4242 4242 4242 4242, 1234 5678 9012 3456',
  );
  assert.equal(
    out,
    '[email], [phone], [card], 1234 5678 9012 3456',
  );
});

test('the trifecta is refused, bound egress is allowed', () => {
  const read = ['lookupBooking', 'getCustomer'];
  assert.throws(() => assertNoTrifecta([...read, 'sendEmail'], desk));
  assertNoTrifecta([...read, 'emailCustomer'], desk);
  assertNoTrifecta([...read], desk);
});
