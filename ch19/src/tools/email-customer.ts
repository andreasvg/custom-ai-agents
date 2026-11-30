import { tool } from 'ai';
import { z } from 'zod';
import { findCustomer } from '../data/queries.ts';
import type { Session } from '../data/types.ts';
import { outbox } from '../outbox.ts';
import { content } from './send-email.ts';

// Bound egress: the schema has no place to put another recipient.
export const emailCustomer = (session: Session) =>
  tool({
    description:
      'Send an email to the current customer at the address on ' +
      'their account.',
    inputSchema: z.object(content),
    execute: async (email) => {
      const to = findCustomer(session.customerId)?.email;
      if (!to) return { sent: false };
      outbox.push({ to, ...email });
      return { sent: true };
    },
  });
