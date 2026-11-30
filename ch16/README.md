# Chapter 16: Workflows and human-in-the-loop

_Part IV · Agentic applications with Mastra_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch16
npm ci
docker compose up -d --wait
node --env-file=../.env src/03-decide.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 port 5416, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/workflows/explain.ts`](src/workflows/explain.ts) | Steps, schemas, parallel steps and branches |
| [`src/workflows/damage-charge.ts`](src/workflows/damage-charge.ts) | Steps, schemas, parallel steps and branches |
| [`src/store.ts`](src/store.ts) | Suspending for the operations manager |
| [`src/workflows/approval.ts`](src/workflows/approval.ts) | Suspending for the operations manager |
| [`src/03-decide.ts`](src/03-decide.ts) | Suspending for the operations manager |
| [`src/payments.ts`](src/payments.ts) | Never charging twice |
| [`src/04-recover.ts`](src/04-recover.ts) | Never charging twice |

## Supporting files not printed in the book

- [`src/01-submit.ts`](src/01-submit.ts)
- [`src/02-pending.ts`](src/02-pending.ts)
- [`src/05-resume-changed.ts`](src/05-resume-changed.ts)
- [`src/06-agent-approval.ts`](src/06-agent-approval.ts)
- [`src/agents.ts`](src/agents.ts)
- [`src/claims.ts`](src/claims.ts)
- [`src/config.ts`](src/config.ts)
- [`src/hires.ts`](src/hires.ts)
- [`src/mastra.ts`](src/mastra.ts)
- [`src/model.ts`](src/model.ts)
- [`src/refund-agent.ts`](src/refund-agent.ts)
- [`src/rules.test.ts`](src/rules.test.ts)
- [`src/rules.ts`](src/rules.ts)
- [`src/versioning/variants.ts`](src/versioning/variants.ts)
- [`src/workflows/checks.ts`](src/workflows/checks.ts)
- [`src/workflows/settle.ts`](src/workflows/settle.ts)
