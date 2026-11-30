import { OpenTelemetry } from '@ai-sdk/otel';
import { registerTelemetry } from 'ai';
import { OTLPTraceExporter } from
  '@opentelemetry/exporter-trace-otlp-proto';
import { resourceFromAttributes } from '@opentelemetry/resources';
import {
  BatchSpanProcessor,
  NodeTracerProvider,
} from '@opentelemetry/sdk-trace-node';
import type { Span } from '@opentelemetry/sdk-trace-node';
import { callContext } from './context.ts';
import { ScrubbingExporter } from './scrub.ts';
import type { ContentMode } from './redact.ts';

// Copies the tenant and message id onto every span as it starts,
// including the spans the AI SDK creates.
const tagSpans = {
  onStart(span: Span) {
    const ctx = callContext.getStore();
    if (!ctx) return;
    span.setAttribute('pickle.tenant', ctx.tenant);
    span.setAttribute('pickle.message_id', ctx.messageId);
  },
  onEnding() {},
  onEnd() {},
  forceFlush: async () => {},
  shutdown: async () => {},
};

export function startTracing(service: string) {
  const url =
    process.env.OTLP_URL ?? 'http://127.0.0.1:7210/v1/traces';
  const mode = (process.env.TRACE_CONTENT ?? 'omit') as ContentMode;
  const provider = new NodeTracerProvider({
    resource: resourceFromAttributes({
      'service.name': service,
      // Phoenix groups traces into projects by this attribute.
      'openinference.project.name': 'pickle-pulley',
    }),
    spanProcessors: [
      tagSpans,
      new BatchSpanProcessor(
        new ScrubbingExporter(new OTLPTraceExporter({ url }), mode),
      ),
    ],
  });
  provider.register();
  registerTelemetry(new OpenTelemetry());
  return () => provider.shutdown();
}
