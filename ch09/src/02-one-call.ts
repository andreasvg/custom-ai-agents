import { invoiceSchema } from './schemas.ts';
import { extract } from './extract.ts';
import { loadBytes } from './documents.ts';

const pdf = await loadBytes('invoice-INV-77810.pdf');
const run = await extract(invoiceSchema, 'pdf-file', pdf);

console.log(JSON.stringify(run.data, null, 2));
console.log(
  `${run.inputTokens} in, ${run.outputTokens} out, ${run.ms} ms`,
);
