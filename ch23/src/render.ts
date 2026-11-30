import type { Notebook } from './notebook.ts';
import { tier } from './tiers.ts';
import type { Draft } from './write.ts';

// Numbers references in order of first citation and marks statements
// that rest on vendors alone.
export function render(draft: Draft, book: Notebook, retrieved: string) {
  const byId = new Map(book.notes.map((n) => [n.id, n]));
  const refs: string[] = [];
  const num = (url: string) => {
    if (!refs.includes(url)) refs.push(url);
    return refs.indexOf(url) + 1;
  };
  const lines = [`# ${draft.title}`];
  for (const sec of draft.sections) {
    lines.push('', `## ${sec.heading}`, '');
    for (const st of sec.statements) {
      const urls = [...new Set(st.noteIds.map((i) => byId.get(i)!.url))];
      const marks = urls.map((u) => `[${num(u)}]`).join('');
      const vendorOnly = urls.every((u) => tier(u) === 'vendor');
      const flag = vendorOnly ? ' (vendor only)' : '';
      lines.push(`${st.text} ${marks}${flag}`);
    }
  }
  if (draft.gaps.length) {
    lines.push('', '## Not found in the sources', '');
    draft.gaps.forEach((g) => lines.push(`- ${g}`));
  }
  lines.push('', '## References', '');
  refs.forEach((url, i) => {
    const n = book.notes.find((x) => x.url === url)!;
    lines.push(`${i + 1}. ${n.title}, ${n.published} (${tier(url)}), ` +
      `${url}, retrieved ${retrieved}`);
  });
  return lines.join('\n');
}
