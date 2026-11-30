import type { ModelMessage } from 'ai';

// Replace results of the named tools that the model has already
// read: any tool message that lies before the latest assistant
// message. The newest results stay, because the model has not
// acted on them yet.
export function stubUsedResults(
  messages: ModelMessage[],
  tools: ReadonlySet<string>,
): ModelMessage[] {
  const lastAssistant = messages.findLastIndex(
    (m) => m.role === 'assistant');
  return messages.map((m, i) => {
    if (m.role !== 'tool' || i > lastAssistant) return m;
    return {
      ...m,
      content: m.content.map((part) =>
        part.type === 'tool-result' && tools.has(part.toolName)
          ? { ...part, output: { type: 'text' as const,
              value: `[${part.toolName} result removed after use]` } }
          : part),
    };
  });
}
