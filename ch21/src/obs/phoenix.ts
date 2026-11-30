// Reads spans back from Phoenix's REST API (Chapter 22 reuses this).
const base = process.env.PHOENIX_URL ?? 'http://127.0.0.1:7210';

export type Span = {
  name: string;
  start_time: string;
  parent_id: string | null;
  context: { trace_id: string; span_id: string };
  attributes: Record<string, unknown>;
};

export async function spans(project = 'pickle-pulley', limit = 500) {
  const url = `${base}/v1/projects/${project}/spans?limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Phoenix ${res.status}`);
  return ((await res.json()) as { data: Span[] }).data;
}

// The spans of the trace that handled one message, oldest first.
export async function traceOf(messageId: string) {
  const all = await spans();
  const hit = all.find(
    (s) => s.attributes['pickle.message_id'] === messageId,
  );
  if (!hit) return [];
  return all
    .filter((s) => s.context.trace_id === hit.context.trace_id)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));
}
