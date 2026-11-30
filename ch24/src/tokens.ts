// A rough estimate, as in Chapter 4: about four characters a token.
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
