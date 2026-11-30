# Chapter 9: Documents and images

_Part II · Building blocks with the AI SDK_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch09
npm ci
node --env-file=../.env src/01-extract-text.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/01-extract-text.ts`](src/01-extract-text.ts) | Reading the text layer with unpdf |
| [`src/documents.ts`](src/documents.ts) | Reading the text layer with unpdf |
| [`src/schemas.ts`](src/schemas.ts) | A schema that carries its own doubts |
| [`src/extract.ts`](src/extract.ts) | One function, three strategies |
| [`src/arithmetic.ts`](src/arithmetic.ts) | Checks that code owns |
| [`src/review.ts`](src/review.ts) | Checks that code owns |
| [`src/03-compare.ts`](src/03-compare.ts) | Measuring the strategies |
| [`src/triage.ts`](src/triage.ts) | Putting the pieces together |
| [`src/04-triage.ts`](src/04-triage.ts) | Putting the pieces together |
| [`src/05-damage-report.ts`](src/05-damage-report.ts) | Putting the pieces together |

## Supporting files not printed in the book

- [`src/02-one-call.ts`](src/02-one-call.ts)
- [`src/config.ts`](src/config.ts)
- [`src/model.ts`](src/model.ts)
- [`src/truth.ts`](src/truth.ts)
