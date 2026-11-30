# Chapter 17: Multi-agent systems

_Part IV · Agentic applications with Mastra_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch17
npm ci
node --env-file=../.env src/02-approval.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/supervisor.ts`](src/supervisor.ts) | A supervisor and its specialists |
| [`src/boundaries.ts`](src/boundaries.ts) | Boundaries and autonomy limits |
| [`src/guard.ts`](src/guard.ts) | Boundaries and autonomy limits |
| [`src/02-approval.ts`](src/02-approval.ts) | Escalating to a person |

## Supporting files not printed in the book

- [`src/01-show-run.ts`](src/01-show-run.ts)
- [`src/agents.ts`](src/agents.ts)
- [`src/boundaries.test.ts`](src/boundaries.test.ts)
- [`src/compare/cases.ts`](src/compare/cases.ts)
- [`src/compare/multi.ts`](src/compare/multi.ts)
- [`src/compare/rules.ts`](src/compare/rules.ts)
- [`src/compare/run.ts`](src/compare/run.ts)
- [`src/compare/single.ts`](src/compare/single.ts)
- [`src/compare/summarise.ts`](src/compare/summarise.ts)
- [`src/compare/types.ts`](src/compare/types.ts)
- [`src/config.ts`](src/config.ts)
- [`src/data/fixture.ts`](src/data/fixture.ts)
- [`src/data/policies.ts`](src/data/policies.ts)
- [`src/data/queries.ts`](src/data/queries.ts)
- [`src/data/types.ts`](src/data/types.ts)
- [`src/desk.ts`](src/desk.ts)
- [`src/guard.test.ts`](src/guard.test.ts)
- [`src/mastra.ts`](src/mastra.ts)
- [`src/model.ts`](src/model.ts)
- [`src/tools/check-availability.ts`](src/tools/check-availability.ts)
- [`src/tools/common.ts`](src/tools/common.ts)
- [`src/tools/get-customer.ts`](src/tools/get-customer.ts)
- [`src/tools/hand-over.ts`](src/tools/hand-over.ts)
- [`src/tools/index.ts`](src/tools/index.ts)
- [`src/tools/lookup-booking.ts`](src/tools/lookup-booking.ts)
- [`src/tools/place-hold.ts`](src/tools/place-hold.ts)
- [`src/tools/search-policy.ts`](src/tools/search-policy.ts)
- [`src/variants.ts`](src/variants.ts)
