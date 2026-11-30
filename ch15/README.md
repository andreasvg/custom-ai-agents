# Chapter 15: Memory and storage in Mastra

_Part IV · Agentic applications with Mastra_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch15
npm ci
docker compose up -d --wait
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 port 5415, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/memory.ts`](src/memory.ts) | Memory as configuration |
| [`src/strategies.ts`](src/strategies.ts) | History and threads |

## Supporting files not printed in the book

- [`src/01-inspect.ts`](src/01-inspect.ts)
- [`src/02-compare.ts`](src/02-compare.ts)
- [`src/03-recall.ts`](src/03-recall.ts)
- [`src/04-registered.ts`](src/04-registered.ts)
- [`src/agent.ts`](src/agent.ts)
- [`src/ask.ts`](src/ask.ts)
- [`src/config.ts`](src/config.ts)
- [`src/mastra.ts`](src/mastra.ts)
- [`src/model.ts`](src/model.ts)
- [`src/profile.ts`](src/profile.ts)
- [`src/scenario.ts`](src/scenario.ts)
- [`src/seed.ts`](src/seed.ts)
