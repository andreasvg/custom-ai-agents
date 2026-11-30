# Chapter 19: Securing AI systems

_Part V · Production_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch19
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
| [`src/tools/send-email.ts`](src/tools/send-email.ts) | The lethal trifecta, audited in code |
| [`src/capabilities.ts`](src/capabilities.ts) | The lethal trifecta, audited in code |
| [`src/tools/email-customer.ts`](src/tools/email-customer.ts) | The lethal trifecta, audited in code |
| [`src/guards.ts`](src/guards.ts) | Controls that sit outside the model |
| [`src/secure.ts`](src/secure.ts) | Controls that sit outside the model |
| [`src/quarantine.ts`](src/quarantine.ts) | Separating the reader from the actor |
| [`src/lockdown.ts`](src/lockdown.ts) | Running code the model wrote |

## Supporting files not printed in the book

- [`src/01-exfil.ts`](src/01-exfil.ts)
- [`src/02-quarantine.ts`](src/02-quarantine.ts)
- [`src/03-sandbox.ts`](src/03-sandbox.ts)
- [`src/04-layers.ts`](src/04-layers.ts)
- [`src/approvals.ts`](src/approvals.ts)
- [`src/config.ts`](src/config.ts)
- [`src/data/fixture.ts`](src/data/fixture.ts)
- [`src/data/queries.ts`](src/data/queries.ts)
- [`src/data/types.ts`](src/data/types.ts)
- [`src/desk-caps.ts`](src/desk-caps.ts)
- [`src/desk.ts`](src/desk.ts)
- [`src/guards.test.ts`](src/guards.test.ts)
- [`src/model.ts`](src/model.ts)
- [`src/outbox.ts`](src/outbox.ts)
- [`src/redact.ts`](src/redact.ts)
- [`src/sandbox.ts`](src/sandbox.ts)
- [`src/tools/check-availability.ts`](src/tools/check-availability.ts)
- [`src/tools/common.ts`](src/tools/common.ts)
- [`src/tools/get-customer.ts`](src/tools/get-customer.ts)
- [`src/tools/index.ts`](src/tools/index.ts)
- [`src/tools/lookup-booking.ts`](src/tools/lookup-booking.ts)
- [`src/tools/lookup-quarantined.ts`](src/tools/lookup-quarantined.ts)
- [`src/tools/place-hold.ts`](src/tools/place-hold.ts)
