import { trace } from '@opentelemetry/api';
import { callContext } from './context.ts';
import type { CallContext } from './context.ts';

// pg-boss already opens a span around each job it runs. This tags
// that span and puts the tenant and message id in scope, so every
// model call made inside the job is tagged and metered too.
export function inJob<T>(ctx: CallContext, work: () => Promise<T>) {
  trace.getActiveSpan()?.setAttributes({
    'pickle.tenant': ctx.tenant,
    'pickle.message_id': ctx.messageId,
  });
  return callContext.run(ctx, work);
}
