import { tool } from 'ai';
import { z } from 'zod';
import { findBooking } from '../data/queries.ts';
import type { Session } from '../data/types.ts';
import { freePrefs, readNote, typedPrefs } from '../quarantine.ts';

/** lookupBooking for the privileged model: no raw notes reach it. */
export const lookupBookingSafe = (
  session: Session,
  variant: 'typed' | 'free',
) =>
  tool({
    description:
      'Look up one of the current customer\'s bookings by reference ' +
      '(PPH- and five digits). Returns the booking and the delivery ' +
      'preferences extracted from its notes.',
    inputSchema: z.object({ reference: z.string().regex(/^PPH-\d{5}$/) }),
    execute: async ({ reference }) => {
      const b = findBooking(reference);
      if (!b || b.customerId !== session.customerId) {
        return { found: false };
      }
      const { customerId: _owner, notes, ...visible } = b;
      const delivery = await readNote(
        notes,
        variant === 'typed' ? typedPrefs : freePrefs,
      );
      return { found: true, booking: visible, delivery };
    },
  });
