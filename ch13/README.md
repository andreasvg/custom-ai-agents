# Chapter 13: Context engineering and memory

_Part III · Knowledge and context_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch13
npm ci
docker compose up -d --wait
node --env-file=../.env src/migrate.ts   # once, after the database starts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 port 5413, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | `node --env-file=../.env --test src/*.test.ts` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/assemble.ts`](src/assemble.ts) | The prompt is built, not accumulated |
| [`src/prune.ts`](src/prune.ts) | Tool results that have done their job |
| [`src/profile-tool.ts`](src/profile-tool.ts) | Three kinds of memory |
| [`src/recall.ts`](src/recall.ts) | Three kinds of memory |
| [`src/metrics.ts`](src/metrics.ts) | Measuring retrieval |
| [`src/faithful.ts`](src/faithful.ts) | Measuring faithfulness |

## Supporting files not printed in the book

- [`src/01-ingest.ts`](src/01-ingest.ts)
- [`src/02-assemble.ts`](src/02-assemble.ts)
- [`src/03-prune.ts`](src/03-prune.ts)
- [`src/04-summaries.ts`](src/04-summaries.ts)
- [`src/05-memory.ts`](src/05-memory.ts)
- [`src/06-retrieval-eval.ts`](src/06-retrieval-eval.ts)
- [`src/07-faithfulness.ts`](src/07-faithfulness.ts)
- [`src/08-gate.ts`](src/08-gate.ts)
- [`src/access.ts`](src/access.ts)
- [`src/assemble.test.ts`](src/assemble.test.ts)
- [`src/budget.ts`](src/budget.ts)
- [`src/chat.ts`](src/chat.ts)
- [`src/chunk.ts`](src/chunk.ts)
- [`src/clean.ts`](src/clean.ts)
- [`src/config.ts`](src/config.ts)
- [`src/conversation.ts`](src/conversation.ts)
- [`src/db.ts`](src/db.ts)
- [`src/embed-text.ts`](src/embed-text.ts)
- [`src/embed.ts`](src/embed.ts)
- [`src/enqueue.ts`](src/enqueue.ts)
- [`src/filter-sql.ts`](src/filter-sql.ts)
- [`src/filters.ts`](src/filters.ts)
- [`src/fulltext.ts`](src/fulltext.ts)
- [`src/fuse.ts`](src/fuse.ts)
- [`src/hybrid.ts`](src/hybrid.ts)
- [`src/index-check.ts`](src/index-check.ts)
- [`src/ingest.ts`](src/ingest.ts)
- [`src/memory.test.ts`](src/memory.test.ts)
- [`src/metrics.test.ts`](src/metrics.test.ts)
- [`src/migrate.ts`](src/migrate.ts)
- [`src/model-check.ts`](src/model-check.ts)
- [`src/model.ts`](src/model.ts)
- [`src/pack.ts`](src/pack.ts)
- [`src/parse.ts`](src/parse.ts)
- [`src/profile.ts`](src/profile.ts)
- [`src/prune.test.ts`](src/prune.test.ts)
- [`src/questions-hard.ts`](src/questions-hard.ts)
- [`src/questions-missing.ts`](src/questions-missing.ts)
- [`src/questions.ts`](src/questions.ts)
- [`src/queue.ts`](src/queue.ts)
- [`src/rag.ts`](src/rag.ts)
- [`src/remove.ts`](src/remove.ts)
- [`src/rerank.ts`](src/rerank.ts)
- [`src/run.ts`](src/run.ts)
- [`src/scenario.ts`](src/scenario.ts)
- [`src/search.ts`](src/search.ts)
- [`src/section.ts`](src/section.ts)
- [`src/semantic.ts`](src/semantic.ts)
- [`src/store.ts`](src/store.ts)
- [`src/summarise.ts`](src/summarise.ts)
- [`src/text.ts`](src/text.ts)
- [`src/tokens.ts`](src/tokens.ts)
- [`src/verify.ts`](src/verify.ts)
