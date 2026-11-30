import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { searchSections } from '../data/policies.ts';

export const searchPolicy = () =>
  createTool({
    id: 'searchPolicy',
    description:
      'Search the public terms of hire: deposits, cancellations, ' +
      'changes, damage waiver, delivery and safety. Returns up to ' +
      'three passages with their document and heading. Returns no ' +
      'passages if nothing matches. It holds no booking data.',
    inputSchema: z.object({
      query: z.string().describe('Keywords, for example "cancel late".'),
    }),
    execute: async ({ query }) => ({
      passages: searchSections(query).map((s) => ({
        source: `${s.title}: ${s.heading}`,
        effectiveFrom: s.effectiveFrom,
        text: s.text,
      })),
    }),
  });
