import { z } from 'zod';
import { pool } from './db.ts';

// Working memory: a small record the model keeps up to date. The
// schema, not the model, decides what the record can hold.
export const profileSchema = z.object({
  contactName: z.string().optional(),
  homeDepot: z.enum(['Leeds', 'York', 'Harrogate', 'Sheffield'])
    .optional(),
  contactPreference: z.enum(['email', 'phone']).optional(),
  openIssues: z.array(z.string().max(120)).max(5).optional(),
});
export type Profile = z.infer<typeof profileSchema>;

export async function getProfile(resourceId: string): Promise<Profile> {
  const { rows } = await pool.query(
    'SELECT data FROM working_memory WHERE resource_id = $1',
    [resourceId],
  );
  return profileSchema.parse(rows[0]?.data ?? {});
}

export async function setProfile(resourceId: string, p: Profile) {
  await pool.query(
    `INSERT INTO working_memory (resource_id, data) VALUES ($1, $2)
     ON CONFLICT (resource_id)
     DO UPDATE SET data = $2, updated_at = now()`,
    [resourceId, JSON.stringify(profileSchema.parse(p))],
  );
}
