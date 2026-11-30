import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bentLift, missingPad } from './claims.ts';
import { chargeFor, reasonsForReview, settlement } from './rules.ts';

test('the waiver caps the charge at the first £100', () => {
  const big = { ...bentLift, estimatedRepairGbp: 400 };
  assert.equal(chargeFor(big, true), 100);
  assert.equal(chargeFor(bentLift, false), 120);
});

test('the charge comes out of the deposit before the card', () => {
  assert.deepEqual(settlement(120, 150), { refundGbp: 30, extraGbp: 0 });
  assert.deepEqual(settlement(180, 150), { refundGbp: 0, extraGbp: 30 });
});

test('a small clean claim needs no person; a flagged one does', () => {
  assert.deepEqual(reasonsForReview(missingPad, 45, []), []);
  assert.equal(reasonsForReview(bentLift, 120, []).length, 2);
});
