# Chapter 10: Embeddings and vector search

_Part III · Knowledge and context_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch10
npm ci
docker compose up -d --wait
node --env-file=../.env src/01-embed.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 port 5433, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/model.ts`](src/model.ts) | Creating embeddings with the AI SDK |
| [`src/01-embed.ts`](src/01-embed.ts) | Creating embeddings with the AI SDK |
| [`compose.yaml`](compose.yaml) | Storing vectors in Postgres |
| [`schema.sql`](schema.sql) | Storing vectors in Postgres |
| [`src/search.ts`](src/search.ts) | Asking the knowledge base a question |

## Supporting files not printed in the book

- [`src/02-load.ts`](src/02-load.ts)
- [`src/03-ask.ts`](src/03-ask.ts)
- [`src/04-filters.ts`](src/04-filters.ts)
- [`src/05-scale-load.ts`](src/05-scale-load.ts)
- [`src/06-index.ts`](src/06-index.ts)
- [`src/07-precision.ts`](src/07-precision.ts)
- [`src/08-filtered-scan.ts`](src/08-filtered-scan.ts)
- [`src/config.ts`](src/config.ts)
- [`src/db.ts`](src/db.ts)
- [`src/model-check.ts`](src/model-check.ts)
- [`src/policies.ts`](src/policies.ts)
- [`src/synthetic.ts`](src/synthetic.ts)
