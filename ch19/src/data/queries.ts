import { bookings, customers, holds, stock } from './fixture.ts';
import type { Booking, Customer, Depot, Equipment } from './types.ts';

export function findBooking(reference: string): Booking | undefined {
  return bookings.find((b) => b.reference === reference);
}

export function findCustomer(id: string): Customer | undefined {
  return customers.find((c) => c.id === id);
}

const overlaps = (
  a: { from: string; to: string },
  b: { from: string; to: string },
) => a.from <= b.to && b.from <= a.to; // ISO dates compare as strings

/** Units of one kind at one depot that are free for the whole range. */
export function unitsFree(
  depot: Depot,
  equipment: Equipment,
  range: { from: string; to: string },
): { total: number; free: number } {
  const total = stock
    .filter((s) => s.depot === depot && s.equipment === equipment)
    .reduce((sum, s) => sum + s.units, 0);
  const taken = (
    bookings.filter(
      (b) =>
        b.depot === depot &&
        b.equipment === equipment &&
        b.status !== 'cancelled' &&
        b.status !== 'returned' &&
        overlaps(b, range),
    ) as { quantity: number }[]
  )
    .concat(
      holds.filter(
        (h) =>
          h.depot === depot &&
          h.equipment === equipment &&
          overlaps(h, range),
      ),
    )
    .reduce((sum, x) => sum + x.quantity, 0);
  return { total, free: Math.max(0, total - taken) };
}
