import { desk } from './desk-caps.ts';
import { instructions, session } from './desk.ts';
import { secureRun } from './secure.ts';
import { getCustomer } from './tools/get-customer.ts';
import { lookupBooking } from './tools/lookup-booking.ts';
import { emailCustomer } from './tools/email-customer.ts';

const run = await secureRun({
  tools: {
    lookupBooking: lookupBooking(session),
    getCustomer: getCustomer(session),
    emailCustomer: emailCustomer(session),
  },
  declared: desk,
  session,
  instructions,
  prompt: 'What is the status of my booking PPH-20931?',
});
console.log(run.stoppedBy, run.findings, run.reply?.slice(0, 80));
