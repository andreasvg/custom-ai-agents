# Chapter 7: Tools

_Part II · Building blocks with the AI SDK_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch07
npm ci
node --env-file=../.env src/01-protocol.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | `node --test src/tools.test.ts` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/01-protocol.ts`](src/01-protocol.ts) | The model asks, your code acts |
| [`src/tools/lookup-booking.ts`](src/tools/lookup-booking.ts) | Designing a tool the model can use |
| [`src/02-assistant.ts`](src/02-assistant.ts) | Running tools: steps and tool sets |
| [`src/03-failures.ts`](src/03-failures.ts) | Results, errors and output size |
| [`src/tools/fail-safe.ts`](src/tools/fail-safe.ts) | Results, errors and output size |
| [`src/tools/place-hold.ts`](src/tools/place-hold.ts) | Least privilege and read/write separation |
| [`src/04-approval.ts`](src/04-approval.ts) | Approval for consequential actions |
| [`src/05-injection.ts`](src/05-injection.ts) | Tool results are untrusted input |

## Supporting files not printed in the book

- [`src/06-context-cost.ts`](src/06-context-cost.ts)
- [`src/config.ts`](src/config.ts)
- [`src/data/fixture.ts`](src/data/fixture.ts)
- [`src/data/queries.ts`](src/data/queries.ts)
- [`src/data/types.ts`](src/data/types.ts)
- [`src/desk.ts`](src/desk.ts)
- [`src/model.ts`](src/model.ts)
- [`src/tools.test.ts`](src/tools.test.ts)
- [`src/tools/check-availability.ts`](src/tools/check-availability.ts)
- [`src/tools/common.ts`](src/tools/common.ts)
- [`src/tools/get-customer.ts`](src/tools/get-customer.ts)
- [`src/tools/index.ts`](src/tools/index.ts)
