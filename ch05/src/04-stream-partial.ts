import { readFile } from 'node:fs/promises';
import { Output, streamText } from 'ai';
import { classificationSchema } from './schema.ts';
import { instructions } from './instructions.ts';
import { chatModel } from './model.ts';

const enquiry = await readFile(
  'data/enquiries/safety-wobble.txt',
  'utf8',
);

const result = streamText({
  model: chatModel,
  instructions,
  prompt: `<enquiry>\n${enquiry}\n</enquiry>`,
  output: Output.object({ schema: classificationSchema }),
});

// Each partial is the JSON so far, repaired to be parseable.
// Print only when a new top-level field appears.
let seen = '';
for await (const partial of result.partialOutputStream) {
  const keys = Object.keys(partial).join(', ');
  if (keys !== seen) console.log('fields so far:', keys);
  seen = keys;
}
const output = await result.output;
console.log('complete:', output.category, output.urgency);
