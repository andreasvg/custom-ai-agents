import { wrapLanguageModel } from 'ai';
import type { LanguageModel } from 'ai';
import type { Pool } from 'pg';
import { cacheKey } from './cache-key.ts';

export interface ResponseStore {
  get(key: string): Promise<any | undefined>;
  set(key: string, value: unknown): Promise<void>;
}

export class PgResponseStore implements ResponseStore {
  pool: Pool;
  ttlSeconds: number;
  constructor(pool: Pool, ttlSeconds = 86_400) {
    this.pool = pool;
    this.ttlSeconds = ttlSeconds;
  }
  async get(key: string) {
    const { rows } = await this.pool.query(
      `select value from response_cache where key = $1
          and created_at > now() - make_interval(secs => $2)`,
      [key, this.ttlSeconds],
    );
    return rows[0]?.value;
  }
  async set(key: string, value: unknown) {
    await this.pool.query(
      `insert into response_cache (key, value) values ($1, $2)
       on conflict (key) do update
         set value = excluded.value, created_at = now()`,
      [key, JSON.stringify(value)],
    );
  }
}

const free = {
  inputTokens: { total: 0, noCache: 0, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 0, text: 0, reasoning: 0 },
};

export function cacheModel(
  model: LanguageModel,
  store: ResponseStore,
  stats = { hits: 0, misses: 0 },
) {
  const inner = model as Exclude<LanguageModel, string>;
  const wrapped = wrapLanguageModel({
    model: inner,
    middleware: {
      wrapGenerate: async ({ doGenerate, params }) => {
        const key = cacheKey(inner.modelId, params);
        const hit = await store.get(key);
        if (hit) {
          stats.hits++;
          // A hit costs no tokens, so it reports none.
          return { ...hit, usage: free };
        }
        stats.misses++;
        const result = await doGenerate();
        if (result.finishReason.unified === 'stop') {
          const { content, finishReason, warnings } = result;
          await store.set(key, { content, finishReason, warnings });
        }
        return result;
      },
    },
  });
  return Object.assign(wrapped, { cacheStats: stats });
}
