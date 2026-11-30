import type { ReadableSpan, SpanExporter }
  from '@opentelemetry/sdk-trace-node';
import { content, scrub } from './redact.ts';
import type { ContentMode } from './redact.ts';

// Scrubs at the last step before export, so no call site can forget.
export class ScrubbingExporter implements SpanExporter {
  inner: SpanExporter;
  mode: ContentMode;
  constructor(inner: SpanExporter, mode: ContentMode) {
    this.inner = inner;
    this.mode = mode;
  }
  export(
    spans: ReadableSpan[],
    done: Parameters<SpanExporter['export']>[1],
  ) {
    if (this.mode === 'full') return this.inner.export(spans, done);
    const clean = spans.map((span) => {
      const attributes = Object.fromEntries(
        Object.entries(span.attributes).map(([k, v]) => [
          k,
          content.has(k) ? (scrub(v, this.mode) as string) : v,
        ]),
      );
      // Same span, other attributes: the original is left untouched.
      return Object.create(span, {
        attributes: { value: attributes },
      }) as ReadableSpan;
    });
    this.inner.export(clean, done);
  }
  shutdown() {
    return this.inner.shutdown();
  }
  forceFlush() {
    return this.inner.forceFlush?.() ?? Promise.resolve();
  }
}
