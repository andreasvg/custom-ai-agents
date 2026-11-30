import { instructions as current } from '../src/instructions.ts';

// Instruction sets we can score side by side. `current` is what the
// classifier ships with. Candidates are tried on the dev split only; the
// held-out split is scored once, for the one we intend to ship.
const sentence =
  ' A dispute about\n  any other charge, such as extra days, fees or VAT, is other.';

export const variants: Record<string, string> = {
  current,
  // Chapter 5's wording, kept as the baseline we measured against.
  ch05: current.replace(sentence, ''),
};
