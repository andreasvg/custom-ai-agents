import { z } from 'zod';
import type { Hit } from './search.ts';

// What the model must return (Chapter 5): an answer plus the chunks
// it relied on, each with the exact words it relied on.
export const draftSchema = z.object({
  status: z.enum(['answered', 'insufficient_evidence']),
  answer: z.string(),
  citations: z.array(
    z.object({ chunkId: z.number().int(), quote: z.string() }),
  ),
});
export type Draft = z.infer<typeof draftSchema>;

export type Cited = { chunkId: number; docId: string; quote: string };

// The shape every caller receives. Chapter 13 scores this type.
export type Answer =
  | { kind: 'answer'; text: string; citations: Cited[] }
  | { kind: 'refusal'; reason: Reason; detail?: string };
export type Reason =
  | 'model-declined'
  | 'no-citations'
  | 'unretrieved-chunk'
  | 'quote-not-found'
  | 'unfaithful'; // added in Chapter 13: see faithful.ts

// Case, punctuation and spacing differences must not matter.
const norm = (s: string) =>
  s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}£%.]+/gu, ' ')
    .trim();

// Code, not the model, decides whether a citation is real: the chunk
// must be one we retrieved for this question, and the quote must
// occur in the passage as the model saw it (heading and body). Any
// failure refuses the whole answer.
export function verify(draft: Draft, retrieved: Hit[]): Answer {
  if (draft.status === 'insufficient_evidence') {
    return { kind: 'refusal', reason: 'model-declined' };
  }
  if (draft.citations.length === 0) {
    return { kind: 'refusal', reason: 'no-citations' };
  }
  const byId = new Map(retrieved.map((h) => [h.id, h]));
  const citations: Cited[] = [];
  for (const { chunkId, quote } of draft.citations) {
    const hit = byId.get(chunkId);
    if (!hit) {
      return { kind: 'refusal', reason: 'unretrieved-chunk',
        detail: String(chunkId) };
    }
    const q = norm(quote);
    const seen = norm(`${hit.heading} ${hit.body}`);
    if (q.split(' ').length < 3 || !seen.includes(q)) {
      return { kind: 'refusal', reason: 'quote-not-found',
        detail: quote };
    }
    citations.push({ chunkId, docId: hit.docId, quote });
  }
  return { kind: 'answer', text: draft.answer, citations };
}
