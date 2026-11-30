import { estimateTokens } from './tokens.ts';
import type { Message } from './conversation.ts';

export type Trimmed = { kept: Message[]; dropped: number };

// Keep the newest whole turns (a user message and its reply) that fit.
// The newest message is always kept, even if it alone is over budget.
export function trimToBudget(
  history: Message[],
  budget: number,
): Trimmed {
  let used = 0;
  let start = history.length;
  while (start > 0) {
    // Step back one turn: an assistant reply and the user message
    // before it, or a lone trailing user message.
    const size = history[start - 1]?.role === 'assistant' ? 2 : 1;
    const turn = history.slice(Math.max(0, start - size), start);
    const cost = turn.reduce(
      (n, m) => n + estimateTokens(m.content),
      0,
    );
    if (used + cost > budget && start < history.length) break;
    used += cost;
    start -= size;
  }
  start = Math.max(0, start);
  return { kept: history.slice(start), dropped: start };
}
