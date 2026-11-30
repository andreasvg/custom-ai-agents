import { MockLanguageModelV4 } from 'ai/test';

export type Plan = { tool: string; input: object } | string;

/**
 * A model that follows a script: step n asks for plan(n), and a
 * string means "reply with this text". No network, no key.
 */
export function scriptedModel(
  plan: (n: number) => Plan,
  tokensPerCall = 500,
) {
  let n = 0;
  return new MockLanguageModelV4({
    doGenerate: async () => {
      const next = plan(n++);
      return {
        content:
          typeof next === 'string'
            ? [{ type: 'text' as const, text: next }]
            : [
                {
                  type: 'tool-call' as const,
                  toolCallId: `call-${n}`,
                  toolName: next.tool,
                  input: JSON.stringify(next.input),
                },
              ],
        finishReason: {
          unified: typeof next === 'string' ? 'stop' : 'tool-calls',
          raw: undefined,
        } as const,
        usage: {
          inputTokens: {
            total: tokensPerCall,
            noCache: tokensPerCall,
            cacheRead: 0,
            cacheWrite: 0,
          },
          outputTokens: { total: 0, text: 0, reasoning: 0 },
        },
        warnings: [],
      };
    },
  });
}
