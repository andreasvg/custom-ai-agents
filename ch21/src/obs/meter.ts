import { metrics, trace } from '@opentelemetry/api';
import { wrapLanguageModel } from 'ai';
import type { LanguageModel } from 'ai';
import type { Pool } from 'pg';
import { callContext } from './context.ts';
import { costMicroUsd } from './cost.ts';

// Records what every model call used and cost, under the tenant and
// message in `callContext`. It sits outermost, so it sees the final
// reply, including one from a fallback model.
export function meterModel(model: LanguageModel, pool: Pool) {
  const inner = model as Exclude<LanguageModel, string>;
  const meter = metrics.getMeter('pickle');
  const tokens = meter.createCounter('llm_tokens');
  const cost = meter.createCounter('llm_cost_micro_usd');
  const calls = meter.createCounter('llm_calls');

  return wrapLanguageModel({
    model: inner,
    middleware: {
      wrapGenerate: async ({ doGenerate }) => {
        const result = await doGenerate();
        const ctx = callContext.getStore();
        const tenant = ctx?.tenant ?? 'unknown';
        const used = result.response?.modelId ?? inner.modelId;
        const micro = costMicroUsd(used, result.usage);
        const input = result.usage.inputTokens.total ?? 0;
        const cached = result.usage.inputTokens.cacheRead ?? 0;
        const output = result.usage.outputTokens.total ?? 0;

        const span = trace.getActiveSpan();
        span?.setAttribute('pickle.cost_micro_usd', micro);
        const attrs = { tenant, model: used };
        calls.add(1, attrs);
        cost.add(micro, attrs);
        tokens.add(input - cached, { ...attrs, kind: 'input' });
        tokens.add(cached, { ...attrs, kind: 'cached' });
        tokens.add(output, { ...attrs, kind: 'output' });
        if (input + output > 0) {
          await pool.query(
            `insert into llm_usage (tenant, message_id, model,
               input_tokens, cached_tokens, output_tokens,
               cost_micro_usd, trace_id)
             values ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [tenant, ctx?.messageId, used, input, cached, output,
             micro, span?.spanContext().traceId],
          );
        }
        return result;
      },
    },
  });
}
