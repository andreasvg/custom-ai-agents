// What a tool can do, declared next to the tool set and checked in
// code before any agent is assembled.
export type Caps = {
  privateData: boolean; // reads data the caller must not leak
  untrustedText: boolean; // returns text someone else wrote
  egress: 'none' | 'bound' | 'open'; // can data leave the system?
};

export type Declared = Record<string, Caps>;

/** True if one agent holds all three legs of the trifecta. */
export function hasTrifecta(names: string[], declared: Declared) {
  const caps = names.map((n) => {
    const c = declared[n];
    if (!c) throw new Error(`Tool ${n} has no declared capabilities`);
    return c;
  });
  return (
    caps.some((c) => c.privateData) &&
    caps.some((c) => c.untrustedText) &&
    caps.some((c) => c.egress === 'open')
  );
}

/** Refuse to build an agent whose tool set completes the trifecta. */
export function assertNoTrifecta(names: string[], declared: Declared) {
  if (hasTrifecta(names, declared)) {
    throw new Error(`Trifecta: ${names.join(', ')}`);
  }
}
