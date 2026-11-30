import { tool } from 'ai';
import { getProfile, profileSchema, setProfile } from './profile.ts';

// The resource id is closed over, as in Chapter 7: the model chooses
// the fields, never whose record it is writing.
export const updateProfile = (resourceId: string) =>
  tool({
    description:
      'Save facts the customer states about themselves that matter ' +
      'in later conversations. Only the fields given are changed.',
    inputSchema: profileSchema,
    execute: async (changes) => {
      const next = { ...(await getProfile(resourceId)), ...changes };
      await setProfile(resourceId, next);
      return { saved: true };
    },
  });
