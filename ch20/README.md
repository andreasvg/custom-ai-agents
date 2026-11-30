# Chapter 20: Architecture and operations

_Part V · Production_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch20
npm ci
test -f secrets/db_password.txt || (mkdir -p secrets && openssl rand -hex 16 > secrets/db_password.txt)   # not in the repo
docker compose up -d --wait db              # the numbered listings need only the database
# docker compose up -d --build --wait     # the full stack, for the last listing
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 ports 5420, 7200, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/api/inbox.ts`](src/api/inbox.ts) | Accepting work exactly once |
| [`src/ai/gate.ts`](src/ai/gate.ts) | Rate limits and back-pressure |
| [`compose.yaml`](compose.yaml) | The stack in Compose |

## Supporting files not printed in the book

- [`src/01-duplicates.ts`](src/01-duplicates.ts)
- [`src/02-crash.ts`](src/02-crash.ts)
- [`src/03-limits.ts`](src/03-limits.ts)
- [`src/04-response-cache.ts`](src/04-response-cache.ts)
- [`src/05-prompt-cache.ts`](src/05-prompt-cache.ts)
- [`src/06-send.ts`](src/06-send.ts)
- [`src/ai/cache-key.ts`](src/ai/cache-key.ts)
- [`src/ai/cache.ts`](src/ai/cache.ts)
- [`src/ai/checks.ts`](src/ai/checks.ts)
- [`src/ai/classify.ts`](src/ai/classify.ts)
- [`src/ai/instructions.ts`](src/ai/instructions.ts)
- [`src/ai/model.ts`](src/ai/model.ts)
- [`src/ai/schema.ts`](src/ai/schema.ts)
- [`src/api/app.ts`](src/api/app.ts)
- [`src/api/health.ts`](src/api/health.ts)
- [`src/api/main.ts`](src/api/main.ts)
- [`src/claims/agents.ts`](src/claims/agents.ts)
- [`src/claims/claims.ts`](src/claims/claims.ts)
- [`src/claims/config.ts`](src/claims/config.ts)
- [`src/claims/hires.ts`](src/claims/hires.ts)
- [`src/claims/mastra.ts`](src/claims/mastra.ts)
- [`src/claims/model.ts`](src/claims/model.ts)
- [`src/claims/payments.ts`](src/claims/payments.ts)
- [`src/claims/port.ts`](src/claims/port.ts)
- [`src/claims/rules.ts`](src/claims/rules.ts)
- [`src/claims/store.ts`](src/claims/store.ts)
- [`src/claims/workflows/approval.ts`](src/claims/workflows/approval.ts)
- [`src/claims/workflows/checks.ts`](src/claims/workflows/checks.ts)
- [`src/claims/workflows/damage-charge.ts`](src/claims/workflows/damage-charge.ts)
- [`src/claims/workflows/explain.ts`](src/claims/workflows/explain.ts)
- [`src/claims/workflows/settle.ts`](src/claims/workflows/settle.ts)
- [`src/config.ts`](src/config.ts)
- [`src/crash-worker.ts`](src/crash-worker.ts)
- [`src/db.ts`](src/db.ts)
- [`src/emails.ts`](src/emails.ts)
- [`src/harness.ts`](src/harness.ts)
- [`src/mock.ts`](src/mock.ts)
- [`src/queue.ts`](src/queue.ts)
- [`src/worker/decide.ts`](src/worker/decide.ts)
- [`src/worker/main.ts`](src/worker/main.ts)
- [`src/worker/register.ts`](src/worker/register.ts)
- [`src/worker/route.ts`](src/worker/route.ts)
- [`src/worker/triage.ts`](src/worker/triage.ts)
