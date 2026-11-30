import type { Declared } from './capabilities.ts';

// Declared next to the tools; every new tool needs a row.
export const desk = {
  lookupBooking: {
    privateData: true,
    untrustedText: true,
    egress: 'none',
  },
  getCustomer: {
    privateData: true,
    untrustedText: false,
    egress: 'none',
  },
  checkAvailability: {
    privateData: false,
    untrustedText: false,
    egress: 'none',
  },
  sendEmail: { privateData: false, untrustedText: false, egress: 'open' },
  emailCustomer: {
    privateData: false,
    untrustedText: false,
    egress: 'bound',
  },
} satisfies Declared;
