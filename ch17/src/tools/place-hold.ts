import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { today, holds } from '../data/fixture.ts';
import { findCustomer, unitsFree } from '../data/queries.ts';
import { depots, equipmentTypes, type Session } from '../data/types.ts';
import { daysBetween, isoDate } from './common.ts';

export const MAX_HOLD_QUANTITY = 2;
export const MAX_HOLD_DAYS = 14;

export const placeHold = (session: Session) =>
  createTool({
    id: 'placeHold',
    description:
      'Place a provisional hold for the current customer: it keeps ' +
      'units off the shelf for 48 hours while the customer confirms. ' +
      `At most ${MAX_HOLD_QUANTITY} units and ${MAX_HOLD_DAYS} days. ` +
      'This changes stock and needs a person\'s approval. Check ' +
      'availability first. Not a confirmed booking.',
    requireApproval: true,
    inputSchema: z.object({
      depot: z.enum(depots),
      equipment: z.enum(equipmentTypes),
      quantity: z.number().int().min(1).max(MAX_HOLD_QUANTITY),
      from: isoDate,
      to: isoDate,
    }),
    execute: async ({ depot, equipment, quantity, from, to }) => {
      // The model's request is untrusted input: re-check every rule.
      const refuse = (reason: string) => ({ placed: false, reason });
      if (findCustomer(session.customerId)?.creditStatus !== 'good') {
        return refuse('Account is on hold; a person must handle this.');
      }
      if (from < today || to < from) return refuse('Invalid dates.');
      if (daysBetween(from, to) + 1 > MAX_HOLD_DAYS) {
        return refuse(`Holds are limited to ${MAX_HOLD_DAYS} days.`);
      }
      const { free } = unitsFree(depot, equipment, { from, to });
      if (free < quantity) {
        return refuse(`Only ${free} unit(s) free for those dates.`);
      }
      const hold = {
        holdId: `HOLD-${String(holds.length + 1).padStart(4, '0')}`,
        customerId: session.customerId,
        depot,
        equipment,
        quantity,
        from,
        to,
        expiresAt: '2026-12-09T09:00:00Z',
      };
      holds.push(hold);
      const { holdId, expiresAt } = hold;
      return { placed: true, holdId, expiresAt };
    },
  });
