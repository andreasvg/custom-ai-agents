import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { findCustomer } from '../data/queries.ts';
import type { Session } from '../data/types.ts';

export const getCustomer = (session: Session) =>
  createTool({
    id: 'getCustomer',
    description:
      'Get the current customer\'s account: name, email, account ' +
      'type, credit status and home depot. Takes no input, because ' +
      'it always describes the customer being served.',
    inputSchema: z.object({}),
    execute: async () => {
      const customer = findCustomer(session.customerId);
      return customer ?? { found: false, message: 'No such account.' };
    },
  });
