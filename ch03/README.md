# Chapter 3: First calls

_Part II · Building blocks with the AI SDK_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch03
npm ci
node --env-file=../.env src/01-first-call.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`tsconfig.json`](tsconfig.json) | A project that runs TypeScript directly |
| [`src/01-first-call.ts`](src/01-first-call.ts) | The first call |
| [`src/02-anatomy.ts`](src/02-anatomy.ts) | What comes back |
| [`src/config.ts`](src/config.ts) | Keeping the provider in one place |
| [`src/model.ts`](src/model.ts) | Keeping the provider in one place |
| [`src/03-parameters.ts`](src/03-parameters.ts) | Generation settings, and why some are ignored |
| [`src/04-reasoning.ts`](src/04-reasoning.ts) | Generation settings, and why some are ignored |
| [`src/05-failures.ts`](src/05-failures.ts) | When calls fail |
| [`src/summarise-enquiry.ts`](src/summarise-enquiry.ts) | Putting it together: an enquiry summariser |
