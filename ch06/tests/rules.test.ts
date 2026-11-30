import { describe, expect, it } from 'vitest';
import { checkEntities } from '../src/rules.ts';
import type { Directory } from '../src/rules.ts';
import { good } from './scripted.ts';

const directory: Directory = {
  hasBooking: (ref) => ref === 'PPH-21877',
  hasInvoice: (ref) => ref === 'INV-77810',
};
const check = (text: string, bookingRefs: string[], invoiceRefs: string[] = []) =>
  checkEntities(text, { ...good.entities, bookingRefs, invoiceRefs }, directory);

describe('checkEntities', () => {
  it('passes references that exist and appear in the text', () => {
    expect(check('Re PPH-21877 and INV-77810', ['PPH-21877'], ['INV-77810'])).toEqual([]);
  });
  it('catches a reference the customer never wrote', () => {
    expect(check('Please extend my booking', ['PPH-21877'])).toEqual([
      'PPH-21877 does not appear in the enquiry',
    ]);
  });
  it('catches a malformed reference before looking it up', () => {
    expect(check('Booking PPH-2187', ['PPH-2187'])).toEqual([
      'PPH-2187 is not a valid reference format',
    ]);
  });
  it('catches a well-formed reference the system does not hold', () => {
    expect(check('Booking PPH-29999', ['PPH-29999'])).toEqual([
      'PPH-29999 is not in the bookings system',
    ]);
  });
  it('does not accept an invoice number as a booking', () => {
    expect(check('Invoice INV-77810', ['INV-77810'])).toEqual([
      'INV-77810 is not a valid reference format',
    ]);
  });
});
