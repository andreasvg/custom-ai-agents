// Case, punctuation and spacing differences must not matter.
export const norm = (s: string) =>
  s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}£%.]+/gu, ' ')
    .trim();

// A quote is real if it occurs in the page, and is long enough to
// mean something.
export const occursIn = (quote: string, text: string) =>
  norm(quote).split(' ').length >= 4 && norm(text).includes(norm(quote));
