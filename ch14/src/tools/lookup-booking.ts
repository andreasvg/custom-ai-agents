import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { findBooking } from '../data/queries.ts';
import type { Session } from '../data/types.ts';

export const lookupBooking = (session: Session) =>
  createTool({
    id: 'lookupBooking',
    description:
      'Look up one of the current customer\'s bookings by its ' +
      'reference (PPH- followed by five digits). Returns the depot, ' +
      'equipment, quantity, dates, status, deposit and notes. ' +
      'Returns found: false if there is no such booking on this ' +
      'customer\'s account.',
    inputSchema: z.object({
      reference: z
        .string()
        .regex(/^PPH-\d{5}$/)
        .describe('Booking reference, for example PPH-20931.'),
    }),
    execute: async ({ reference }) => {
      const booking = findBooking(reference);
      // Someone else's booking looks exactly like a missing one.
      if (!booking || booking.customerId !== session.customerId) {
        return { found: false, message: `No booking ${reference}.` };
      }
      const { customerId: _owner, ...visible } = booking;
      return { found: true, booking: visible };
    },
  });
