type Message = { role: 'user' | 'assistant'; content: string };
import { estimateTokens } from './tokens.ts';

// One labelled slot in the prompt. Items are whole units (a note, a
// passage) in priority order; the budget is an estimate in tokens.
export type Block = { name: string; items: string[]; budget: number };

export type Row = { name: string; tokens: number; dropped: number };

// Stable material goes first and volatile material last, so that the
// start of the prompt repeats from call to call.
export function assemble(
  base: string,
  blocks: Block[],
  recent: Message[],
) {
  const rows: Row[] = [];
  let text = base;
  for (const { name, items, budget } of blocks) {
    const kept: string[] = [];
    let used = 0;
    for (const item of items) {
      const cost = estimateTokens(item);
      if (used + cost > budget) break; // whole items only
      kept.push(item);
      used += cost;
    }
    const dropped = items.length - kept.length;
    rows.push({ name, tokens: used, dropped });
    if (kept.length > 0) {
      text += `\n\n<${name}>\n${kept.join('\n')}\n</${name}>`;
    }
  }
  const turns = recent.reduce(
    (n, m) => n + estimateTokens(m.content), 0);
  rows.push({ name: 'recent turns', tokens: turns, dropped: 0 });
  return { instructions: text, messages: recent, rows };
}
