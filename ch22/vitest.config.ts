import { defineConfig } from 'vitest/config';

// Only the fast, deterministic tests run under `npm test`. Evaluations
// are scripts in evals/, run on purpose, because they cost money.
export default defineConfig({
  test: { include: ['tests/**/*.test.ts'] },
});
