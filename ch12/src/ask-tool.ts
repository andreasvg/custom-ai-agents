import { generateText, isStepCount, Output, tool } from 'ai';
import { z } from 'zod';
import type { Filters } from './filters.ts';
import { hybridSearch } from './hybrid.ts';
import { chatModel } from './model.ts';
import { type RagResult, asPassages, instructions } from './rag.ts';
import type { Hit } from './search.ts';
import { draftSchema, verify } from './verify.ts';

// Retrieval as a tool: the model decides whether to search, and
// with what words. The audience is fixed here, from the session
// (Chapter 7), so the model cannot ask for staff text.
export function askWithTool(question: string, filters: Filters) {
  const seen = new Map<number, Hit>();
  const searchPolicies = tool({
    description: 'Search the hire policies. Call once per topic.',
    inputSchema: z.object({ query: z.string().describe('Search words') }),
    execute: async ({ query }) => {
      const hits = await hybridSearch(query, filters, 4);
      for (const h of hits) seen.set(h.id, h);
      return asPassages(hits) || 'No passages found.';
    },
  });
  return generateText({
    model: chatModel,
    instructions: `${instructions}\n` +
      'Search before answering a policy question. ' +
      'Do not search for greetings.',
    prompt: question,
    tools: { searchPolicies },
    stopWhen: isStepCount(6),
    output: Output.object({ schema: draftSchema }),
  }).then((r): RagResult & { searches: number; calls: number } => ({
    question,
    hits: [...seen.values()],
    answer: verify(r.output, [...seen.values()]),
    tokens: r.usage.totalTokens ?? 0,
    searches: r.steps.flatMap((s) => s.toolCalls).length,
    calls: r.steps.length,
  }));
}
