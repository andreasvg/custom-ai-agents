import { readdirSync, readFileSync } from 'node:fs';

export type Section = {
  docId: string;
  title: string;
  heading: string;
  effectiveFrom: string;
  text: string;
};

const dir = new URL('../../data/policies/', import.meta.url);

// "key: value" lines between the --- fences.
function frontMatter(raw: string) {
  const [, head = '', body = ''] = raw.split(/^---$/m);
  const meta = Object.fromEntries(
    head
      .trim()
      .split('\n')
      .map((l) => l.split(/: (.*)/s)),
  );
  return { meta, body };
}

/** Public, current sections only. Staff notes and superseded
 * versions never enter the index, so no prompt can reach them. */
export const sections: Section[] = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .flatMap((file) => {
    const raw = readFileSync(new URL(file, dir), 'utf8');
    const { meta, body } = frontMatter(raw);
    if (meta.access !== 'public' || meta.superseded_on) return [];
    return body
      .split(/^## /m)
      .slice(1)
      .map((part) => {
        const [heading = '', ...rest] = part.split('\n');
        return {
          docId: meta.doc_id!,
          title: meta.title!,
          heading: heading.trim(),
          effectiveFrom: meta.effective_from!,
          text: rest.join('\n').trim(),
        };
      });
  });

const stop = new Set(
  'the and for how long what when can will our you are'.split(' '),
);

// Crude stemming: the first five letters, so "returned" meets "return".
const words = (s: string) =>
  (s.toLowerCase().match(/[a-z]{3,}/g) ?? [])
    .filter((w) => !stop.has(w))
    .map((w) => w.slice(0, 5));

/** Rank sections by how many distinct query words they contain.
 * Chapter 12's retrieval would replace this function and nothing
 * else: the tool's input and output stay the same. */
export function searchSections(query: string, limit = 3): Section[] {
  const q = new Set(words(query));
  return sections
    .map((s) => {
      const text = new Set(words(s.text));
      const head = new Set(words(`${s.title} ${s.heading}`));
      // A hit in the heading counts three times a hit in the text.
      const score = [...q].reduce(
        (n, w) => n + (head.has(w) ? 3 : 0) + (text.has(w) ? 1 : 0),
        0,
      );
      return { s, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.s);
}
