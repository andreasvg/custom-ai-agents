// What the span attributes may carry out of the process:
//   omit   - nothing but the length (the default)
//   redact - the text, with emails and phone numbers masked
//   full   - everything (local debugging only)
export type ContentMode = 'omit' | 'redact' | 'full';

const patterns: Array<[RegExp, string]> = [
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email]'],
  [/(?:\+44\s?|\b0)\d{3,4}[\s-]?\d{3}[\s-]?\d{3,4}\b/g, '[phone]'],
];

export function redact(text: string): string {
  return patterns.reduce((t, [re, to]) => t.replace(re, to), text);
}

// Attributes that hold prompts, replies or tool data.
export const content = new Set([
  'gen_ai.input.messages',
  'gen_ai.output.messages',
  'gen_ai.system_instructions',
  'gen_ai.tool.definitions',
  'gen_ai.tool.call.arguments',
  'gen_ai.tool.call.result',
]);

export function scrub(value: unknown, mode: ContentMode): unknown {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return mode === 'redact'
    ? redact(text)
    : `[omitted: ${text.length} characters]`;
}
