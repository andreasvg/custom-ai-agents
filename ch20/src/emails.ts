import { readFileSync } from 'node:fs';

// Sample inbound emails, as the mail provider would send them.
export const email = (id: string) =>
  JSON.parse(
    readFileSync(
      new URL(`../data/emails/${id}.json`, import.meta.url),
      'utf8',
    ),
  );
