import { traceOf } from './obs/phoenix.ts';

const id = process.argv[2] ?? 'trace-1';
const trace = await traceOf(id);
const depth = (parent: string | null): number => {
  const up = trace.find((s) => s.context.span_id === parent);
  return up ? 1 + depth(up.parent_id) : 0;
};
for (const s of trace) {
  const a = s.attributes;
  const extra = [
    s.parent_id === null || depth(s.parent_id) === 0
      ? a['pickle.tenant']
      : undefined,
    a['gen_ai.response.model'],
    a['gen_ai.usage.input_tokens'] &&
      `${a['gen_ai.usage.input_tokens']} in`,
    a['pickle.cost_micro_usd'] && `${a['pickle.cost_micro_usd']} µ$`,
  ].filter(Boolean);
  console.log(
    `${'  '.repeat(depth(s.parent_id))}${s.name}  ${extra.join('  ')}`
      .trimEnd(),
  );
}
