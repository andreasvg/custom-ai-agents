// Docker's health check: exit 0 if the API answers /healthz.
const url = `http://127.0.0.1:${process.env.PORT ?? 3000}/healthz`;
const ok = await fetch(url).then((r) => r.ok, () => false);
process.exit(ok ? 0 : 1);
