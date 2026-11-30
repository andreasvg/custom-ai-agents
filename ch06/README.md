# Chapter 6: Testing and evaluating probabilistic code

_Part II · Building blocks with the AI SDK_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch06
npm ci
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | `vitest run` |
| `npm run eval` | `node --env-file=../.env evals/run.ts` |
| `npm run eval:gate` | `node --env-file=../.env evals/run.ts --runs 3 --label ci && node evals/gate-cli.ts results/ci.json` |

## Listings in reading order

| File | Section |
|---|---|
| [`tests/scripted.ts`](tests/scripted.ts) | Deterministic tests with scripted models |
| [`tests/order.test.ts`](tests/order.test.ts) | Deterministic tests with scripted models |
| [`evals/gate.ts`](evals/gate.ts) | Running evaluations in CI |
| [`evals/thresholds.json`](evals/thresholds.json) | Running evaluations in CI |

## Supporting files not printed in the book

- [`src/classify.ts`](src/classify.ts)
- [`src/config.ts`](src/config.ts)
- [`src/instructions.ts`](src/instructions.ts)
- [`src/model.ts`](src/model.ts)
- [`src/rules.ts`](src/rules.ts)
- [`src/schema.ts`](src/schema.ts)
