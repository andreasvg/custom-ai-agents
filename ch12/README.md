# Chapter 12: Retrieval-augmented generation done properly

_Part III · Knowledge and context_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch12
npm ci
docker compose up -d --wait
node --env-file=../.env src/migrate.ts   # once, after the database starts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 port 5412, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | `node --env-file=../.env --test src/*.test.ts` |

## Listings in reading order

| File | Section |
|---|---|
| [`migrations/001-fulltext.sql`](migrations/001-fulltext.sql) | Why one kind of search is not enough |
| [`src/fulltext.ts`](src/fulltext.ts) | Why one kind of search is not enough |
| [`src/rerank.ts`](src/rerank.ts) | Reranking |
| [`src/verify.ts`](src/verify.ts) | Answers that carry their evidence |
| [`src/trust.ts`](src/trust.ts) | Permissions and poisoned documents |

## Supporting files not printed in the book

- [`src/01-ingest.ts`](src/01-ingest.ts)
- [`src/02-compare.ts`](src/02-compare.ts)
- [`src/03-refund.ts`](src/03-refund.ts)
- [`src/04-ask.ts`](src/04-ask.ts)
- [`src/05-modes.ts`](src/05-modes.ts)
- [`src/06-refusals.ts`](src/06-refusals.ts)
- [`src/07-poison.ts`](src/07-poison.ts)
- [`src/access.ts`](src/access.ts)
- [`src/ask-tool.ts`](src/ask-tool.ts)
- [`src/chunk.ts`](src/chunk.ts)
- [`src/clean.ts`](src/clean.ts)
- [`src/config.ts`](src/config.ts)
- [`src/db.ts`](src/db.ts)
- [`src/embed.ts`](src/embed.ts)
- [`src/enqueue.ts`](src/enqueue.ts)
- [`src/filter-sql.ts`](src/filter-sql.ts)
- [`src/filters.ts`](src/filters.ts)
- [`src/fuse.test.ts`](src/fuse.test.ts)
- [`src/fuse.ts`](src/fuse.ts)
- [`src/hybrid.ts`](src/hybrid.ts)
- [`src/ingest.ts`](src/ingest.ts)
- [`src/migrate.ts`](src/migrate.ts)
- [`src/model-check.ts`](src/model-check.ts)
- [`src/model.ts`](src/model.ts)
- [`src/pack.ts`](src/pack.ts)
- [`src/parse.ts`](src/parse.ts)
- [`src/permissions.test.ts`](src/permissions.test.ts)
- [`src/questions-hard.ts`](src/questions-hard.ts)
- [`src/questions-missing.ts`](src/questions-missing.ts)
- [`src/questions.ts`](src/questions.ts)
- [`src/queue.ts`](src/queue.ts)
- [`src/rag.ts`](src/rag.ts)
- [`src/remove.ts`](src/remove.ts)
- [`src/run.ts`](src/run.ts)
- [`src/search.ts`](src/search.ts)
- [`src/section.ts`](src/section.ts)
- [`src/store.ts`](src/store.ts)
- [`src/text.ts`](src/text.ts)
- [`src/verify.test.ts`](src/verify.test.ts)
