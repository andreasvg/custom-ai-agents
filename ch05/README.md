# Chapter 5: Structured output

_Part II · Building blocks with the AI SDK_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch05
npm ci
node --env-file=../.env src/01-first-object.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/01-first-object.ts`](src/01-first-object.ts) | From prose to a contract |
| [`src/schema.ts`](src/schema.ts) | Writing the contract in Zod |
| [`src/02-schema-translation.ts`](src/02-schema-translation.ts) | Writing the contract in Zod |
| [`src/instructions.ts`](src/instructions.ts) | The enquiry classifier |
| [`src/classify.ts`](src/classify.ts) | The enquiry classifier |
| [`src/rules.ts`](src/rules.ts) | Schema-valid is not correct |
| [`src/05-failure-paths.ts`](src/05-failure-paths.ts) | Invalid output, retries and the abstain path |
| [`src/03-choice-and-array.ts`](src/03-choice-and-array.ts) | Other shapes, streaming and tool calls |
| [`src/04-stream-partial.ts`](src/04-stream-partial.ts) | Other shapes, streaming and tool calls |

## Supporting files not printed in the book

- [`src/classify-enquiry.ts`](src/classify-enquiry.ts)
- [`src/config.ts`](src/config.ts)
- [`src/model.ts`](src/model.ts)
- [`src/triage-table.ts`](src/triage-table.ts)
