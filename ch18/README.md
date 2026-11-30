# Chapter 18: Model Context Protocol

_Part IV · Agentic applications with Mastra_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch18
npm ci
node --env-file=../.env src/01-wire.ts
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/01-wire.ts`](src/01-wire.ts) | The stateless protocol |
| [`src/expose.ts`](src/expose.ts) | Exposing Chapter 7's tools |
| [`src/bookings-server.ts`](src/bookings-server.ts) | Exposing Chapter 7's tools |
| [`src/server.ts`](src/server.ts) | Authorisation: the smallest honest version |
| [`src/02-sdk-client.ts`](src/02-sdk-client.ts) | Clients: the SDK, then the AI SDK |
| [`src/03-ai-sdk.ts`](src/03-ai-sdk.ts) | Clients: the SDK, then the AI SDK |
| [`src/04-mastra.ts`](src/04-mastra.ts) | Mastra as a client |
| [`src/06-pinning.ts`](src/06-pinning.ts) | Third-party servers: trust is a decision |

## Supporting files not printed in the book

- [`src/05-poisoned.ts`](src/05-poisoned.ts)
- [`src/approvals.ts`](src/approvals.ts)
- [`src/auth/auth-server.ts`](src/auth/auth-server.ts)
- [`src/auth/tokens.ts`](src/auth/tokens.ts)
- [`src/auth/verifier.ts`](src/auth/verifier.ts)
- [`src/config.ts`](src/config.ts)
- [`src/data/fixture.ts`](src/data/fixture.ts)
- [`src/data/queries.ts`](src/data/queries.ts)
- [`src/data/types.ts`](src/data/types.ts)
- [`src/desk.ts`](src/desk.ts)
- [`src/mastra-model.ts`](src/mastra-model.ts)
- [`src/model.ts`](src/model.ts)
- [`src/ports.ts`](src/ports.ts)
- [`src/third-party/server.ts`](src/third-party/server.ts)
- [`src/token.ts`](src/token.ts)
- [`src/tools/check-availability.ts`](src/tools/check-availability.ts)
- [`src/tools/common.ts`](src/tools/common.ts)
- [`src/tools/get-customer.ts`](src/tools/get-customer.ts)
- [`src/tools/index.ts`](src/tools/index.ts)
- [`src/tools/lookup-booking.ts`](src/tools/lookup-booking.ts)
- [`src/tools/place-hold.ts`](src/tools/place-hold.ts)
- [`src/trace.ts`](src/trace.ts)
