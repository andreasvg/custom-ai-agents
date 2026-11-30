import type { McpServer } from '@modelcontextprotocol/server';
import { requireScopes } from '@modelcontextprotocol/server';
import type { ToolSet } from 'ai';

type Options = {
  scope: string;
  readOnly: boolean;
};

/**
 * Register one of Chapter 7's tools on an MCP server. The tool keeps
 * its name, description, schema and `execute`; only the wrapper is new.
 */
export function expose(
  server: McpServer,
  name: string,
  source: ToolSet[string],
  { scope, readOnly }: Options,
) {
  server.registerTool(
    name,
    {
      // Chapter 7's descriptions are plain strings.
      description: source.description as string,
      inputSchema: source.inputSchema as never,
      annotations: readOnly
        ? { readOnlyHint: true }
        : { readOnlyHint: false, destructiveHint: true },
      scopeChallenge: requireScopes(scope),
    },
    (async (input: unknown) => {
      const result = await source.execute!(input as never, {
        toolCallId: `mcp-${name}`,
        messages: [],
        context: undefined,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(result) }],
        structuredContent: result as Record<string, unknown>,
      };
    }) as never,
  );
}
