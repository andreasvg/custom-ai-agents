# Chapter 11: Ingestion pipelines

_Part III · Knowledge and context_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch11
npm ci
docker compose up -d --wait
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 port 5411, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/section.ts`](src/section.ts) | Chunking: choosing by measurement |
| [`schema.sql`](schema.sql) | Metadata and the schema |
| [`src/access.ts`](src/access.ts) | Metadata and the schema |
| [`src/ingest.ts`](src/ingest.ts) | Re-ingestion, deletion and versions |
| [`src/queue.ts`](src/queue.ts) | Running ingestion as a background job |

## Supporting files not printed in the book

- [`src/01-chunks.ts`](src/01-chunks.ts)
- [`src/02-compare.ts`](src/02-compare.ts)
- [`src/03-ingest.ts`](src/03-ingest.ts)
- [`src/04-search.ts`](src/04-search.ts)
- [`src/05-lifecycle.ts`](src/05-lifecycle.ts)
- [`src/06-failure.ts`](src/06-failure.ts)
- [`src/chunk.ts`](src/chunk.ts)
- [`src/clean.ts`](src/clean.ts)
- [`src/config.ts`](src/config.ts)
- [`src/db.ts`](src/db.ts)
- [`src/embed.ts`](src/embed.ts)
- [`src/enqueue.ts`](src/enqueue.ts)
- [`src/filters.ts`](src/filters.ts)
- [`src/model-check.ts`](src/model-check.ts)
- [`src/model.ts`](src/model.ts)
- [`src/pack.ts`](src/pack.ts)
- [`src/parse.ts`](src/parse.ts)
- [`src/questions.ts`](src/questions.ts)
- [`src/remove.ts`](src/remove.ts)
- [`src/run.ts`](src/run.ts)
- [`src/search.ts`](src/search.ts)
- [`src/store.ts`](src/store.ts)
- [`src/text.ts`](src/text.ts)
