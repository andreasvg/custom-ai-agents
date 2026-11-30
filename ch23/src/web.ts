import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export type Page = {
  url: string;
  title: string;
  published: string;
  text: string;
};

// The fixture "web": a folder of pages. A live version replaces this
// file and keeps the two exported functions.
const dir = fileURLToPath(new URL('../data/web/', import.meta.url));
const pages: Page[] = readdirSync(dir).map((f) => {
  const [head, ...rest] = readFileSync(dir + f, 'utf8').split('\n\n');
  const field = (k: string) =>
    head.match(new RegExp(`^${k}: (.*)$`, 'm'))![1];
  return {
    url: field('url'),
    title: field('title'),
    published: field('published'),
    text: rest.join('\n\n').trim(),
  };
});

const words = (s: string): string[] =>
  s.toLowerCase().match(/[a-z0-9]{4,}/g) ?? [];

// Terms that few pages contain count for more (inverse document
// frequency), so "safety" is not drowned out by "electric".
const docs = pages.map((p) => ({
  p,
  title: new Set(words(p.title)),
  body: words(p.text),
}));
const idf = (w: string) =>
  Math.log(
    1 + docs.length / (1 + docs.filter((d) =>
      d.title.has(w) || d.body.includes(w)).length),
  );

export function search(query: string, max = 5) {
  const terms = new Set(words(query));
  return docs
    .map(({ p, title, body }) => {
      let score = 0;
      for (const w of terms) {
        const tf = (title.has(w) ? 3 : 0) +
          Math.min(body.filter((x) => x === w).length, 3);
        score += tf * idf(w);
      }
      return { p, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(({ p }) => ({
      url: p.url,
      title: p.title,
      published: p.published,
      snippet: p.text.replace(/\s+/g, ' ').slice(0, 160),
    }));
}

export const fetchPage = (url: string) =>
  pages.find((p) => p.url === url);
