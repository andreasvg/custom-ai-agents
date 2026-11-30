# Chapter 23: Capstone: a research agent with referenced reports

_Part VI · Capstones_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch23
npm ci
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
| [`src/notebook.ts`](src/notebook.ts) | Reading pages without trusting them |
| [`src/caps.ts`](src/caps.ts) | Reading pages without trusting them |
| [`src/budget.ts`](src/budget.ts) | Searching under a budget |
| [`src/tools.ts`](src/tools.ts) | Searching under a budget |
| [`src/check.ts`](src/check.ts) | Reports that can be checked |

## Supporting files not printed in the book

- [`src/01-report.ts`](src/01-report.ts)
- [`src/02-eval.ts`](src/02-eval.ts)
- [`src/03-planted.ts`](src/03-planted.ts)
- [`src/04-planted.ts`](src/04-planted.ts)
- [`src/capabilities.ts`](src/capabilities.ts)
- [`src/check.test.ts`](src/check.test.ts)
- [`src/config.ts`](src/config.ts)
- [`src/faithful.ts`](src/faithful.ts)
- [`src/model.ts`](src/model.ts)
- [`src/reader.ts`](src/reader.ts)
- [`src/render.ts`](src/render.ts)
- [`src/report.ts`](src/report.ts)
- [`src/research.ts`](src/research.ts)
- [`src/score.ts`](src/score.ts)
- [`src/stops.ts`](src/stops.ts)
- [`src/text.ts`](src/text.ts)
- [`src/tiers.ts`](src/tiers.ts)
- [`src/web.ts`](src/web.ts)
- [`src/write.ts`](src/write.ts)
