import { createHash } from 'node:crypto';
import { z } from 'zod';
import { instructions } from './instructions.ts';
import { classificationSchema } from './schema.ts';

// Everything that decides what the classifier says. The snapshot is
// the dated id the provider reported, not the alias we asked for.
// Two results are comparable only if their identities are, or differ
// in exactly the part you are testing.
export interface Identity {
  snapshot: string;
  instructions: string;
  schema: string;
}

const short = (text: string) =>
  createHash('sha256').update(text).digest('hex').slice(0, 10);

export function identityOf(snapshot: string, text = instructions) {
  const parts: Identity = {
    snapshot,
    instructions: short(text),
    schema: short(JSON.stringify(z.toJSONSchema(classificationSchema))),
  };
  return { ...parts, id: short(JSON.stringify(parts)) };
}
