import { generateText } from 'ai';
import type { Message } from './conversation.ts';
import { chatModel } from './model.ts';

// Fold turns that no longer fit into the running summary. The
// instruction names what must survive: summaries lose identifiers
// first, and identifiers are what later questions ask for.
export async function summarise(
  previous: string,
  dropped: Message[],
): Promise<string> {
  const { text } = await generateText({
    model: chatModel,
    instructions:
      'You maintain a running summary of a customer conversation for ' +
      'Pickle & Pulley Hire. Merge the new turns into the summary in ' +
      'at most 120 words. Keep every reference number, amount, date, ' +
      'name, decision and open question exactly as written. Drop ' +
      'pleasantries. Output the summary only.',
    prompt:
      `<summary>${previous || '(empty)'}</summary>\n<new-turns>\n` +
      dropped.map((m) => `${m.role}: ${m.content}`).join('\n') +
      '\n</new-turns>',
  });
  return text.trim();
}
