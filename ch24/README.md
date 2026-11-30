# Chapter 24: Capstone: natural-language analytics over SQL

_Part VI · Capstones_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch24
npm ci
docker compose up -d --wait
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 port 5424, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | `node --env-file=../.env --test src/*.test.ts` |

## Listings in reading order

| File | Section |
|---|---|
| [`roles.sql`](roles.sql) | A role that can only read |
| [`src/sql-rules.ts`](src/sql-rules.ts) | Reading the statement before it runs |
| [`src/run-sql.ts`](src/run-sql.ts) | Bounding what a query may cost |
| [`src/analyse.ts`](src/analyse.ts) | The loop and the explanation |

## Supporting files not printed in the book

- [`src/01-seed.ts`](src/01-seed.ts)
- [`src/02-layers.ts`](src/02-layers.ts)
- [`src/03-ask.ts`](src/03-ask.ts)
- [`src/04-eval.ts`](src/04-eval.ts)
- [`src/05-injection.ts`](src/05-injection.ts)
- [`src/06-planted.ts`](src/06-planted.ts)
- [`src/assemble.ts`](src/assemble.ts)
- [`src/capabilities.ts`](src/capabilities.ts)
- [`src/check-answer.ts`](src/check-answer.ts)
- [`src/compare.ts`](src/compare.ts)
- [`src/config.ts`](src/config.ts)
- [`src/data.ts`](src/data.ts)
- [`src/db.ts`](src/db.ts)
- [`src/examples.ts`](src/examples.ts)
- [`src/faithful.ts`](src/faithful.ts)
- [`src/gold.test.ts`](src/gold.test.ts)
- [`src/gold.ts`](src/gold.ts)
- [`src/guard.test.ts`](src/guard.test.ts)
- [`src/instructions.ts`](src/instructions.ts)
- [`src/model.ts`](src/model.ts)
- [`src/redact.ts`](src/redact.ts)
- [`src/schema-context.ts`](src/schema-context.ts)
- [`src/sql-guard.ts`](src/sql-guard.ts)
- [`src/sql-tool.ts`](src/sql-tool.ts)
- [`src/tokens.ts`](src/tokens.ts)
