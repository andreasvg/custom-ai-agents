import { metrics } from '@opentelemetry/api';
import { PrometheusExporter } from '@opentelemetry/exporter-prometheus';
import { MeterProvider } from '@opentelemetry/sdk-metrics';
import type { PgBoss } from 'pg-boss';
import type { Pool } from 'pg';
import type { Gate } from '../ai/gate.ts';
import { queueStats } from './queue-stats.ts';

// Serves /metrics for a scraper. The queue figures are read from the
// database when someone scrapes, so they cannot go stale.
export async function startMetrics(opts: {
  boss: PgBoss;
  pool: Pool;
  queues: string[];
  gate: Gate;
  port?: number;
}) {
  const exporter = new PrometheusExporter({ port: opts.port ?? 7211 });
  const provider = new MeterProvider({ readers: [exporter] });
  metrics.setGlobalMeterProvider(provider);
  const meter = provider.getMeter('pickle');

  const jobs = meter.createObservableGauge('queue_jobs', {
    description: 'Jobs by queue and state: ready, active or delayed',
  });
  const oldest = meter.createObservableGauge('queue_oldest_ready_s', {
    description: 'Seconds the longest-waiting ready job has waited',
  });
  const limited = meter.createObservableCounter('provider_429', {
    description: '429 responses this process has seen from the provider',
  });
  const inFlight = meter.createObservableGauge('model_calls_in_flight');

  meter.addBatchObservableCallback(
    async (result) => {
      for (const queue of opts.queues) {
        const r = await queueStats(opts.pool, queue);
        for (const state of ['ready', 'active', 'delayed'] as const) {
          result.observe(jobs, r[state], { queue, state });
        }
        result.observe(oldest, r.oldestReadySeconds, { queue });
      }
      result.observe(limited, opts.gate.rateLimited);
      result.observe(inFlight, opts.gate.active);
    },
    [jobs, oldest, limited, inFlight],
  );
  return () => provider.shutdown();
}
