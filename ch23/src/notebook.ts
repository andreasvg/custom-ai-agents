import { z } from 'zod';
import { occursIn } from './text.ts';
import type { Page } from './web.ts';

export const noteSchema = z.object({
  notes: z
    .array(z.object({ claim: z.string().max(200), quote: z.string() }))
    .max(4),
});

type RawNote = z.infer<typeof noteSchema>['notes'][number];

export type Note = {
  id: number;
  sub: number; // index of the sub-question it answers
  url: string;
  title: string;
  published: string;
  claim: string;
  quote: string;
};

export class Notebook {
  notes: Note[] = [];
  rejected = 0; // quotes that were not in the page

  add(page: Page, sub: number, items: RawNote[]) {
    const added: Note[] = [];
    for (const { claim, quote } of items) {
      if (this.notes.some((n) => n.url === page.url && n.quote === quote))
        continue; // the same evidence twice
      if (!occursIn(quote, page.text)) {
        this.rejected++;
        continue;
      }
      const { url, title, published } = page;
      const note = { id: this.notes.length + 1, sub, url, title,
        published, claim, quote };
      this.notes.push(note);
      added.push(note);
    }
    return added;
  }
}
