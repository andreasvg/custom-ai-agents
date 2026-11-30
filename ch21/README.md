# Chapter 21: Observability and cost control

_Part V · Production_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd ch21
npm ci
test -f secrets/db_password.txt || (mkdir -p secrets && openssl rand -hex 16 > secrets/db_password.txt)   # not in the repo
docker compose up -d --wait
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 ports 5421, 7210, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`compose.yaml`](compose.yaml) | Traces |
| [`src/obs/tracing.ts`](src/obs/tracing.ts) | Traces |
| [`src/obs/redact.ts`](src/obs/redact.ts) | Logging without leaking |
| [`src/obs/meter.ts`](src/obs/meter.ts) | Cost per request and per tenant |
| [`src/obs/queue-stats.ts`](src/obs/queue-stats.ts) | Queue health and rate limits |
| [`src/obs/budget.ts`](src/obs/budget.ts) | Budgets and fallbacks |

## Supporting files not printed in the book

- [`src/10-first-trace.ts`](src/10-first-trace.ts)
- [`src/11-traced-jobs.ts`](src/11-traced-jobs.ts)
- [`src/12-queue-metrics.ts`](src/12-queue-metrics.ts)
- [`src/13-budget.ts`](src/13-budget.ts)
- [`src/14-show-trace.ts`](src/14-show-trace.ts)
- [`src/ai/cache-key.ts`](src/ai/cache-key.ts)
- [`src/ai/cache.ts`](src/ai/cache.ts)
- [`src/ai/checks.ts`](src/ai/checks.ts)
- [`src/ai/classify.ts`](src/ai/classify.ts)
- [`src/ai/gate.ts`](src/ai/gate.ts)
- [`src/ai/instructions.ts`](src/ai/instructions.ts)
- [`src/ai/model.ts`](src/ai/model.ts)
- [`src/ai/schema.ts`](src/ai/schema.ts)
- [`src/api/app.ts`](src/api/app.ts)
- [`src/api/health.ts`](src/api/health.ts)
- [`src/api/inbox.ts`](src/api/inbox.ts)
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
- [`src/db.ts`](src/db.ts)
- [`src/emails.ts`](src/emails.ts)
- [`src/harness.ts`](src/harness.ts)
- [`src/mock.ts`](src/mock.ts)
- [`src/obs/context.ts`](src/obs/context.ts)
- [`src/obs/cost.ts`](src/obs/cost.ts)
- [`src/obs/job.ts`](src/obs/job.ts)
- [`src/obs/metrics.ts`](src/obs/metrics.ts)
- [`src/obs/phoenix.ts`](src/obs/phoenix.ts)
- [`src/obs/scrub.ts`](src/obs/scrub.ts)
- [`src/queue.ts`](src/queue.ts)
- [`src/worker/decide.ts`](src/worker/decide.ts)
- [`src/worker/main.ts`](src/worker/main.ts)
- [`src/worker/register.ts`](src/worker/register.ts)
- [`src/worker/route.ts`](src/worker/route.ts)
- [`src/worker/triage.ts`](src/worker/triage.ts)
