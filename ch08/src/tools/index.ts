import type { Session } from '../data/types.ts';
import { checkAvailability } from './check-availability.ts';
import { getCustomer } from './get-customer.ts';
import { handOver } from './hand-over.ts';
import { lookupBooking } from './lookup-booking.ts';
import { placeHold } from './place-hold.ts';

/** Read-only tools: nothing here changes any state. */
export const readOnlyTools = (session: Session) => ({
  lookupBooking: lookupBooking(session),
  getCustomer: getCustomer(session),
  checkAvailability: checkAvailability(),
});

/** Read-only tools plus the way out: a person takes over. */
export const answerTools = (session: Session) => ({
  ...readOnlyTools(session),
  handOver: handOver(),
});

/** Everything, including the one tool that writes. */
export const deskTools = (session: Session) => ({
  ...readOnlyTools(session),
  placeHold: placeHold(session),
});

/** Pass as `toolApproval`. Writes wait for a person. */
export const deskApproval = {
  placeHold: 'user-approval' as const,
};
