import { z } from 'zod';

// Chapter 13's profile, as a schema Mastra will enforce: the
// fields and limits are the same, so the comparison is fair.
export const profileSchema = z.object({
  contactName: z.string().optional(),
  homeDepot: z.enum(['Leeds', 'York', 'Harrogate', 'Sheffield'])
    .optional(),
  contactPreference: z.enum(['email', 'phone']).optional(),
  openIssues: z.array(z.string().max(120)).max(5).optional(),
});
export type Profile = z.infer<typeof profileSchema>;
