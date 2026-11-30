# Chapter 4: Conversations and streaming APIs

_Part II · Building blocks with the AI SDK_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch04
npm ci
node --env-file=../.env src/01-stateless.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/01-stateless.ts`](src/01-stateless.ts) | The model keeps no conversation |
| [`src/store.ts`](src/store.ts) | Conversation state on the server |
| [`src/reply.ts`](src/reply.ts) | Streaming a reply over SSE |
| [`src/app.ts`](src/app.ts) | Streaming a reply over SSE |
| [`src/03-disconnect-check.ts`](src/03-disconnect-check.ts) | When the client goes away |
| [`src/budget.ts`](src/budget.ts) | A budget for the history |
| [`src/05-trimming.ts`](src/05-trimming.ts) | A budget for the history |

## Supporting files not printed in the book

- [`src/02-ui-stream.ts`](src/02-ui-stream.ts)
- [`src/04-failures.ts`](src/04-failures.ts)
- [`src/config.ts`](src/config.ts)
- [`src/model.ts`](src/model.ts)
- [`src/server.ts`](src/server.ts)
