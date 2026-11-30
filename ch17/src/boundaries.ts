import type { Session } from './data/types.ts';
import { checkAvailability } from './tools/check-availability.ts';
import { getCustomer } from './tools/get-customer.ts';
import { handOver } from './tools/hand-over.ts';
import { lookupBooking } from './tools/lookup-booking.ts';
import { placeHold } from './tools/place-hold.ts';
import { searchPolicy } from './tools/search-policy.ts';

/** Every tool the desk has, built once per session. */
const everything = (session: Session) => ({
  lookupBooking: lookupBooking(session),
  getCustomer: getCustomer(session),
  checkAvailability: checkAvailability(),
  searchPolicy: searchPolicy(),
  placeHold: placeHold(session),
  handOver: handOver(),
});
type Name = keyof ReturnType<typeof everything>;

/** The delegation boundary: which agent may call which tool.
 * Anything not listed here does not exist for that agent. */
export const allowed = {
  triage: [],
  bookings: ['lookupBooking', 'getCustomer', 'checkAvailability'],
  policy: ['searchPolicy'],
  holds: ['lookupBooking', 'checkAvailability', 'placeHold'],
  supervisor: ['handOver'],
} as const satisfies Record<string, readonly Name[]>;

export function toolsFor<R extends keyof typeof allowed>(
  role: R,
  session: Session,
) {
  const all = everything(session);
  const names = allowed[role] as readonly Name[];
  return Object.fromEntries(names.map((n) => [n, all[n]])) as Pick<
    typeof all,
    (typeof allowed)[R][number]
  >;
}
