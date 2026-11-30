import { words } from './text.ts';

// Pack sentences up to a word limit, so a long section becomes
// several chunks that never cut a sentence in half.
export function pack(text: string, maxWords: number): string[] {
  const out: string[] = [];
  let current: string[] = [];
  for (const s of text.split(/(?<=[.!?])\s+/)) {
    const size = words(current.join(' ')).length + words(s).length;
    if (current.length > 0 && size > maxWords) {
      out.push(current.join(' '));
      current = [];
    }
    current.push(s);
  }
  if (current.length > 0) out.push(current.join(' '));
  return out;
}
