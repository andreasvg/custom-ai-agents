import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { unitsFree } from '../data/queries.ts';
import { depots, equipmentTypes } from '../data/types.ts';
import { isoDate } from './common.ts';

export const checkAvailability = () =>
  createTool({
    id: 'checkAvailability',
    description:
      'Check how many units of one kind of equipment are free at ' +
      'one depot for every day from `from` to `to` inclusive. ' +
      'Counts confirmed bookings and provisional holds. Does not ' +
      'reserve anything. Never guess dates: if they come from a ' +
      'booking, wait for the booking lookup to return first.',
    inputSchema: z.object({
      depot: z.enum(depots),
      equipment: z.enum(equipmentTypes),
      from: isoDate,
      to: isoDate,
    }),
    execute: async ({ depot, equipment, from, to }) => {
      if (to < from) {
        return {
          error: 'invalid_range',
          message: '`to` is before `from`; check the dates again.',
        };
      }
      const { total, free } = unitsFree(depot, equipment, { from, to });
      return {
        depot,
        equipment,
        from,
        to,
        totalUnits: total,
        freeUnits: free,
      };
    },
  });
