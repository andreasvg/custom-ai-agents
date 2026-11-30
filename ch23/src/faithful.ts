import { generateText, Output } from 'ai';
import { z } from 'zod';
import type { Finding } from './check.ts';
import { chatModel } from './model.ts';
import type { Notebook } from './notebook.ts';
import type { Draft } from './write.ts';

const verdicts = z.object({
  verdicts: z.array(
    z.object({ id: z.string(), supported: z.boolean() }),
  ),
});

// Faithfulness (Chapter 13): does each statement follow from the
// quotes it cites? One call judges the whole report.
export async function checkFaithful(draft: Draft, book: Notebook) {
  const byId = new Map(book.notes.map((n) => [n.id, n]));
  const items: string[] = [];
  draft.sections.forEach((sec, i) =>
    sec.statements.forEach((st, j) => {
      const quotes = st.noteIds
        .map((id) => byId.get(id))
        .filter((n) => n !== undefined)
        .map((n) => `  [published ${n.published}] "${n.quote}"`);
      if (quotes.length)
        items.push(`<s id="${i}.${j}">${st.text}\n${quotes.join('\n')}</s>`);
    }));
  const { output } = await generateText({
    model: chatModel,
    instructions:
      'For each statement, decide whether the quotes under it support ' +
      'every claim in it, including numbers, dates and comparisons. Each quote carries ' +
      'its publication date, which may be used. ' +
      'Judge the quotes only, never your own knowledge.',
    prompt: items.join('\n'),
    output: Output.object({ schema: verdicts }),
  });
  return output.verdicts
    .filter((v) => !v.supported)
    .map((v): Finding => {
      const [section, statement] = v.id.split('.').map(Number);
      return { section, statement, problem: 'unsupported' };
    });
}
