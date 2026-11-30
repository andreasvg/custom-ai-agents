import type { Declared } from './capabilities.ts';

// The agent holds no private data and has no open egress. Page text
// can still mislead it, but it cannot send anything anywhere.
export const research = {
  search: { privateData: false, untrustedText: true, egress: 'none' },
  read: { privateData: false, untrustedText: true, egress: 'bound' },
} satisfies Declared;
