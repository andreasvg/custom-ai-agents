// A cheap, deterministic check on the rationale: every phrase it puts in
// quotation marks must appear in the enquiry. It cannot say whether the
// rationale is any good, only whether it quotes words that exist.

// Compare modulo case, quote style, and the line breaks (some after a
// hyphen) that email clients insert into the middle of a sentence.
const squash = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’“”"]/g, "'")
    .replace(/-\s*\n\s*/g, '-')
    .replace(/\s+/g, ' ');

export function quotedSpans(rationale: string): string[] {
  const spans = rationale.matchAll(/["“]([^"”]{3,})["”]/g);
  return [...spans].map((m) => m[1]!);
}

export function quotesAreReal(rationale: string, enquiry: string) {
  const text = squash(enquiry);
  return quotedSpans(rationale).every((q) =>
    // An ellipsis means the model skipped words: check each piece.
    squash(q)
      .split(/…|\.\.\./)
      .map((piece) => piece.trim().replace(/[.,;?]$/, '').trim())
      .every((piece) => piece === '' || text.includes(piece)),
  );
}
