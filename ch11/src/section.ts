import type { Chunker } from './chunk.ts';
import { pack } from './pack.ts';

// One chunk per heading, split only when a section is long. The
// embedded text starts with the heading, as in Chapter 10; with
// `context` it starts with the document title and the heading.
export const bySection = (
  maxWords: number,
  context: boolean,
): Chunker => ({
  name: context ? 'section-context' : 'section',
  chunk: (d) =>
    d.sections.flatMap((s) =>
      pack(s.body, maxWords).map((body) => ({
        heading: s.heading,
        body,
        embedText: context
          ? `${d.title} > ${s.heading}\n\n${body}`
          : `${s.heading}\n${body}`,
      })),
    ),
});
