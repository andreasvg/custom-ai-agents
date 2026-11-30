# Chapter 8: The agent loop

_Part II · Building blocks with the AI SDK_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch08
npm ci
node --env-file=../.env src/03-agent.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | `node --test src/*.test.ts` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/loop.ts`](src/loop.ts) | The loop, written out |
| [`src/budget.ts`](src/budget.ts) | Knowing when to stop |
| [`src/detect.ts`](src/detect.ts) | When the loop goes wrong |
| [`src/03-agent.ts`](src/03-agent.ts) | ToolLoopAgent: the same loop as configuration |
| [`src/trace.ts`](src/trace.ts) | ToolLoopAgent: the same loop as configuration |
| [`src/04-approval-loop.ts`](src/04-approval-loop.ts) | Approval inside the loop |
| [`src/compare/agent.ts`](src/compare/agent.ts) | Workflow or agent: the same task, measured |

## Supporting files not printed in the book

- [`src/01-manual-loop.ts`](src/01-manual-loop.ts)
- [`src/02-loop-failures.ts`](src/02-loop-failures.ts)
- [`src/compare/cases.ts`](src/compare/cases.ts)
- [`src/compare/rules.ts`](src/compare/rules.ts)
- [`src/compare/run.ts`](src/compare/run.ts)
- [`src/compare/summarise.ts`](src/compare/summarise.ts)
- [`src/compare/types.ts`](src/compare/types.ts)
- [`src/compare/workflow.ts`](src/compare/workflow.ts)
- [`src/config.ts`](src/config.ts)
- [`src/data/fixture.ts`](src/data/fixture.ts)
- [`src/data/queries.ts`](src/data/queries.ts)
- [`src/data/types.ts`](src/data/types.ts)
- [`src/desk.ts`](src/desk.ts)
- [`src/loop.test.ts`](src/loop.test.ts)
- [`src/mock.ts`](src/mock.ts)
- [`src/model.ts`](src/model.ts)
- [`src/tools.test.ts`](src/tools.test.ts)
- [`src/tools/check-availability.ts`](src/tools/check-availability.ts)
- [`src/tools/common.ts`](src/tools/common.ts)
- [`src/tools/fail-safe.ts`](src/tools/fail-safe.ts)
- [`src/tools/get-customer.ts`](src/tools/get-customer.ts)
- [`src/tools/hand-over.ts`](src/tools/hand-over.ts)
- [`src/tools/index.ts`](src/tools/index.ts)
- [`src/tools/lookup-booking.ts`](src/tools/lookup-booking.ts)
- [`src/tools/place-hold.ts`](src/tools/place-hold.ts)
