import { extract } from './extract.ts';
import type { Strategy } from './extract.ts';
import { pdfText, textChars } from './documents.ts';
import { reviewInvoice } from './review.ts';
import type { Flag } from './arithmetic.ts';
import { invoiceSchema } from './schemas.ts';
import type { Invoice } from './schemas.ts';

const MIN_TEXT_CHARS = 200;
const knownBookings = new Set(['PPH-20931']);

export type Outcome =
  | { decision: 'accept'; route: Strategy; invoice: Invoice }
  | { decision: 'review'; route: Strategy; flags: Flag[] };

// Cheap route first: text for born-digital PDFs, page images when the
// PDF has no text layer. Code, not the model, decides which.
export async function processInvoice(pdf: Uint8Array): Promise<Outcome> {
  const route: Strategy =
    (await textChars(pdf)) >= MIN_TEXT_CHARS ? 'text' : 'page-images';
  try {
    const { data } = await extract(invoiceSchema, route, pdf);
    const text = route === 'text' ? await pdfText(pdf) : undefined;
    const flags = reviewInvoice(data, { text, knownBookings });
    return flags.length === 0
      ? { decision: 'accept', route, invoice: data }
      : { decision: 'review', route, flags };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'failed';
    return {
      decision: 'review',
      route,
      flags: [{ check: 'extraction', message }],
    };
  }
}
