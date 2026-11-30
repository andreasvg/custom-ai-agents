import { readdirSync, readFileSync } from 'node:fs';
import { generateText, Output } from 'ai';
import { instructions } from './ai/instructions.ts';
import { classificationSchema } from './ai/schema.ts';
import { chatModel } from './ai/model.ts';

// A long, stable prefix: the instructions plus the policy library.
const dir = new URL('../data/policies/', import.meta.url);
const policies = readdirSync(dir)
  .map((f) => readFileSync(new URL(f, dir), 'utf8'))
  .join('\n\n');
const long = `${instructions}\n\nPolicy reference:\n${policies}`;

async function call(label: string, prefix: string, enquiry: string) {
  const { usage } = await generateText({
    model: chatModel,
    instructions: prefix,
    prompt: `<enquiry>\n${enquiry}\n</enquiry>`,
    output: Output.object({ schema: classificationSchema }),
    maxOutputTokens: 400,
  });
  const d = usage.inputTokenDetails;
  console.log(
    label.padEnd(22),
    `input ${usage.inputTokens}`,
    `cached ${d.cacheReadTokens}`,
    `uncached ${d.noCacheTokens}`,
  );
}

await call('1 cold', long, 'Is a 10m scissor lift free on 3 July?');
await call('2 same prefix', long, 'Please extend PPH-21702 by two days.');
await call('3 prefix changed', `Note.\n${long}`, 'Is a tower free?');
await call('4 short prefix', instructions, 'Is a tower free?');
await call('5 short, again', instructions, 'Is a hoist free?');
