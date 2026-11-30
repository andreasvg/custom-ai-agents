import { readFileSync } from 'node:fs';

// Read and validate configuration once, at start-up. A value is
// either plain (`NAME`) or, for secrets, a file path (`NAME_FILE`),
// which is how Docker secrets reach a container.
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

export function secret(name: string): string {
  const file = process.env[`${name}_FILE`];
  return file ? readFileSync(file, 'utf8').trim() : required(name);
}

const number = (name: string, fallback: number) =>
  Number(process.env[name] ?? fallback);

export const config = {
  databaseUrl: () => {
    const host = process.env.DB_HOST ?? '127.0.0.1';
    const port = process.env.DB_PORT ?? '5421';
    const password = encodeURIComponent(secret('DB_PASSWORD'));
    return `postgres://pickle:${password}@${host}:${port}/pickle`;
  },
  port: number('PORT', 3000),
  // Jobs this worker process runs at once, and model calls it makes
  // at once. They are different limits (Section 20.4).
  jobConcurrency: number('JOB_CONCURRENCY', 4),
  modelConcurrency: number('MODEL_CONCURRENCY', 4),
  jobExpireSeconds: number('JOB_EXPIRE_SECONDS', 120),
  // How often pg-boss looks for jobs whose worker has gone silent.
  superviseSeconds: number('SUPERVISE_SECONDS', 30),
  logLevel: process.env.LOG_LEVEL ?? 'info',
};
