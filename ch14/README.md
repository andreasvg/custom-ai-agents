# Chapter 14: Why a framework? Mastra's architecture

_Part IV · Agentic applications with Mastra_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
(cd ch08 && npm ci)   # this chapter imports code from ch08/
cd ch14
npm ci
node --env-file=../.env src/03-ai-sdk-model.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/model.ts`](src/model.ts) | Setting up |
| [`src/03-ai-sdk-model.ts`](src/03-ai-sdk-model.ts) | Setting up |
| [`src/tools/lookup-booking.ts`](src/tools/lookup-booking.ts) | Porting the agent and its tools |
| [`src/agents.ts`](src/agents.ts) | Porting the agent and its tools |
| [`src/01-first-run.ts`](src/01-first-run.ts) | Porting the agent and its tools |
| [`src/compare/agent.ts`](src/compare/agent.ts) | Porting the agent and its tools |
| [`src/02-approval.ts`](src/02-approval.ts) | Porting the agent and its tools |
| [`src/mastra/index.ts`](src/mastra/index.ts) | Studio: looking inside |

## Supporting files not printed in the book

- [`src/budget.ts`](src/budget.ts)
- [`src/compare/cases.ts`](src/compare/cases.ts)
- [`src/compare/rules.ts`](src/compare/rules.ts)
- [`src/compare/run.ts`](src/compare/run.ts)
- [`src/compare/summarise.ts`](src/compare/summarise.ts)
- [`src/compare/types.ts`](src/compare/types.ts)
- [`src/config.ts`](src/config.ts)
- [`src/data/fixture.ts`](src/data/fixture.ts)
- [`src/data/queries.ts`](src/data/queries.ts)
- [`src/data/types.ts`](src/data/types.ts)
- [`src/desk.ts`](src/desk.ts)
- [`src/detect.ts`](src/detect.ts)
- [`src/tools/check-availability.ts`](src/tools/check-availability.ts)
- [`src/tools/common.ts`](src/tools/common.ts)
- [`src/tools/get-customer.ts`](src/tools/get-customer.ts)
- [`src/tools/hand-over.ts`](src/tools/hand-over.ts)
- [`src/tools/index.ts`](src/tools/index.ts)
- [`src/tools/place-hold.ts`](src/tools/place-hold.ts)
