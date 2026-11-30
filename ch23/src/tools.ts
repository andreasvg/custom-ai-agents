import { tool } from 'ai';
import { z } from 'zod';
import type { Budget } from './budget.ts';
import { Notebook } from './notebook.ts';
import { readPage } from './reader.ts';
import { fetchPage, search } from './web.ts';

// The agent's two tools. Budgets are enforced here, in code.
export function makeTools(subs: string[], budget: Budget) {
  const book = new Notebook();
  const seen = new Set<string>(); // the only URLs read may open
  const tools = {
    search: tool({
      description: 'Search the web. Returns titles, dates and snippets.',
      inputSchema: z.object({ query: z.string() }),
      execute: async ({ query }) => {
        if (!budget.take('searches')) {
          return { error: 'search budget spent' };
        }
        const hits = search(query);
        hits.forEach((h) => seen.add(h.url));
        return { hits };
      },
    }),
    read: tool({
      description:
        'Read one page returned by search and record evidence for ' +
        'a sub-question (its index, from 0). Returns the notes.',
      inputSchema: z.object({ url: z.string(), sub: z.number().int() }),
      execute: async ({ url, sub }) => {
        const page = seen.has(url) ? fetchPage(url) : undefined;
        if (!page) return { error: 'not a page returned by search' };
        if (budget.tokensLeft <= 0 || !budget.take('reads')) {
          return { error: 'read budget spent' };
        }
        const r = await readPage(page, subs[sub] ?? subs[0]);
        budget.tokens += r.tokens;
        const notes = book.add(page, sub, r.items);
        return {
          notes: notes.map((n) => ({ id: n.id, claim: n.claim })),
        };
      },
    }),
  };
  return { book, tools };
}
