import { readFile } from 'node:fs/promises';
import { generateText } from 'ai';
import { config } from './config.ts';
import { chatModel } from './model.ts';

const enquiry = await readFile('data/enquiries/scissor-lift.txt', 'utf8');
const started = Date.now();
const result = await generateText({
  model: chatModel,
  instructions:
    'Summarise this hire enquiry in at most three short lines: what ' +
    'the customer wants; dates, places, equipment, references; ' +
    'anything needing a person. Use only what is in the enquiry.',
  prompt: enquiry,
  timeout: config.requestTimeoutMs,
});

console.log(result.text);
console.log(`finish: ${result.finishReason}`);
console.log(`tokens: ${result.usage.inputTokens} in, ` +
  `${result.usage.outputTokens} out`);
console.log(`time: ${Date.now() - started} ms`);
