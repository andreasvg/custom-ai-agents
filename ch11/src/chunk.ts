import { words } from './text.ts';
import type { ParsedDoc } from './parse.ts';
import { bySection } from './section.ts';

// `body` is what we store and later show to a model. `embedText` is
// what we embed. They differ only for the contextual strategy.
export type Chunk = {
  heading: string;
  body: string;
  embedText: string;
};

export type Chunker = { name: string; chunk: (d: ParsedDoc) => Chunk[] };

export const wholeDocument: Chunker = {
  name: 'document',
  chunk: (d) => {
    const text = d.sections
      .map((s) => `${s.heading}\n${s.body}`)
      .join('\n\n');
    return [{ heading: d.title, body: text, embedText: text }];
  },
};

// Ignores structure: a window of `size` words every `size - overlap`.
export const fixedWindows = (size: number, overlap: number): Chunker => ({
  name: `fixed-${size}-${overlap}`,
  chunk: (d) => {
    const tagged = d.sections.flatMap((s) =>
      words(`${s.heading} ${s.body}`).map((w) => ({ w, h: s.heading })),
    );
    const chunks: Chunk[] = [];
    for (let at = 0; at < tagged.length; at += size - overlap) {
      const part = tagged.slice(at, at + size);
      const text = part.map((t) => t.w).join(' ');
      chunks.push({ heading: part[0].h, body: text, embedText: text });
      if (at + size >= tagged.length) break;
    }
    return chunks;
  },
});

export const allChunkers: Chunker[] = [
  wholeDocument,
  fixedWindows(100, 20),
  fixedWindows(50, 10),
  bySection(100, false),
  bySection(100, true),
];

export function chunkerByName(name: string): Chunker {
  const found = allChunkers.find((c) => c.name === name);
  if (!found) throw new Error(`unknown chunker "${name}"`);
  return found;
}
