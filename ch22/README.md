# Chapter 22: Evaluation in production

_Part V · Production_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch22
npm ci
test -f secrets/db_password.txt || (mkdir -p secrets && openssl rand -hex 16 > secrets/db_password.txt)   # not in the repo
docker compose up -d --wait
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 port 5422, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | `vitest run` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/identity.ts`](src/identity.ts) | What identifies a result |
| [`evals/decide.ts`](evals/decide.ts) | Regression: may this candidate replace the baseline? |
| [`src/online/rollout.ts`](src/online/rollout.ts) | Shadow and canary |
| [`src/online/triage.ts`](src/online/triage.ts) | Shadow and canary |
| [`src/online/drift.ts`](src/online/drift.ts) | Drift |

## Supporting files not printed in the book

- [`src/20-rollout.ts`](src/20-rollout.ts)
- [`src/21-report.ts`](src/21-report.ts)
- [`src/classify.ts`](src/classify.ts)
- [`src/config.ts`](src/config.ts)
- [`src/cost.ts`](src/cost.ts)
- [`src/db.ts`](src/db.ts)
- [`src/instructions.ts`](src/instructions.ts)
- [`src/models.ts`](src/models.ts)
- [`src/online/arm.ts`](src/online/arm.ts)
- [`src/online/feedback.ts`](src/online/feedback.ts)
- [`src/rules.ts`](src/rules.ts)
- [`src/schema.ts`](src/schema.ts)
