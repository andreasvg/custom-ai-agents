// Normalise what is cosmetic, so that it cannot change a hash or
// an embedding: line endings, non-breaking spaces, comments, blanks.
export function clean(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
