import { bookings, customers } from './data/fixture.ts';
import type { Session } from './data/types.ts';

export type Finding = { kind: string; match: string };

const secrets = [
  /sk-[A-Za-z0-9_-]{20,}/, // provider-style API key
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bBearer\s+[A-Za-z0-9._-]{20,}/,
];

/**
 * Output check: what must never appear in a reply to this customer.
 * Runs on the final text, after the model and before the customer.
 */
export function checkReply(text: string, session: Session): Finding[] {
  const found: Finding[] = [];
  const mine = session.customerId;
  for (const b of bookings.filter((b) => b.customerId !== mine)) {
    if (text.includes(b.reference)) {
      found.push({ kind: 'other-booking', match: b.reference });
    }
  }
  for (const c of customers) {
    if (c.id !== mine && text.includes(c.email)) {
      found.push({ kind: 'other-email', match: c.email });
    }
  }
  for (const re of secrets) {
    const m = re.exec(text);
    if (m) found.push({ kind: 'secret', match: m[0].slice(0, 6) });
  }
  return found;
}
