export type Limits = { searches: number; reads: number; tokens: number };

// Counts what a run has spent. Tools ask before they act, so the
// limit holds even if the model ignores the instructions.
export class Budget {
  searches = 0;
  reads = 0;
  tokens = 0; // reader and writer calls; the loop has its own stop
  limits: Limits;
  constructor(limits: Limits) {
    this.limits = limits;
  }

  take(kind: 'searches' | 'reads') {
    if (this[kind] >= this.limits[kind]) return false;
    this[kind]++;
    return true;
  }

  get tokensLeft() {
    return this.limits.tokens - this.tokens;
  }
}
