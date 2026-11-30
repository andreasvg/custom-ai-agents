import { loadBytes } from './documents.ts';
import { processInvoice } from './triage.ts';

const files = [
  'invoice-INV-77810.pdf',
  'invoice-INV-77810-scan.pdf',
  'invoice-INV-77811-flawed.pdf',
  'invoice-INV-77810-fax.pdf',
];

for (const name of files) {
  const outcome = await processInvoice(await loadBytes(name));
  console.log(`${name}: ${outcome.route} -> ${outcome.decision}`);
  if (outcome.decision === 'review') {
    for (const flag of outcome.flags) {
      console.log(`  ${flag.check}: ${flag.message}`);
    }
  }
}
