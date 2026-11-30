import { extract } from './extract.ts';
import type { Strategy } from './extract.ts';
import { loadBytes, pdfText } from './documents.ts';
import { reviewInvoice } from './review.ts';
import { invoiceSchema } from './schemas.ts';
import { score, truth } from './truth.ts';

const strategies: Strategy[] = ['text', 'pdf-file', 'page-images'];
const knownBookings = new Set(['PPH-20931']);
const runs = 5;
const median = (xs: number[]) =>
  xs.toSorted((a, b) => a - b)[xs.length >> 1]!;

for (const [name, expected] of Object.entries(truth)) {
  const pdf = await loadBytes(name);
  const text = await pdfText(pdf);
  for (const strategy of strategies) {
    const ms: number[] = [];
    let wrong = 0; // runs with at least one wrong field
    let missed = 0; // ...that the review checks did not flag
    let noLookup = 0; // ...that arithmetic and patterns alone missed
    let flagged = 0; // runs sent to a person
    let last;
    for (let i = 0; i < runs; i++) {
      last = await extract(invoiceSchema, strategy, pdf);
      ms.push(last.ms);
      const ctx = {
        knownBookings,
        text: strategy === 'text' ? text : undefined,
      };
      const flags = reviewInvoice(last.data, ctx);
      const isWrong = score(last.data, expected) < 1;
      if (isWrong) wrong++;
      if (flags.length > 0) flagged++;
      if (isWrong && flags.length === 0) missed++;
      const bare = reviewInvoice(last.data, { text: ctx.text });
      if (isWrong && bare.length === 0) noLookup++;
    }
    console.log(
      [
        name.padEnd(28),
        strategy.padEnd(11),
        `${last!.inputTokens} in`,
        `${last!.outputTokens} out`,
        `${median(ms)} ms`,
        `wrong ${wrong}/${runs}`,
        `flagged ${flagged}/${runs}`,
        `missed ${missed}`,
        `missed without lookup ${noLookup}`,
      ].join(' | '),
    );
  }
}
