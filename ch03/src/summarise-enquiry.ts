import { readFile } from 'node:fs/promises';
import { APICallError, generateText } from 'ai';
import { config } from './config.ts';
import { chatModel } from './model.ts';

const instructions = `You summarise customer enquiries for the
operations desk of Pickle & Pulley Hire, a UK equipment-hire company.
Write at most three short lines:
1. What the customer wants.
2. Any dates, places, equipment or reference numbers mentioned.
3. Anything that needs a person's attention (complaints, safety).
Use only information in the enquiry. Do not invent details.`;

const path = process.argv[2];
if (!path) {
  console.error('Usage: node src/summarise-enquiry.ts <enquiry.txt>');
  process.exit(2);
}

// Ctrl+C cancels the in-flight request instead of leaving it running.
const controller = new AbortController();
process.once('SIGINT', () => controller.abort());

try {
  const enquiry = await readFile(path, 'utf8');
  const result = await generateText({
    model: chatModel,
    instructions,
    prompt: enquiry,
    maxOutputTokens: 1_000,
    maxRetries: 2,
    timeout: config.requestTimeoutMs,
    abortSignal: controller.signal,
  });

  if (result.finishReason !== 'stop') {
    throw new Error(`Incomplete summary: ${result.finishReason}`);
  }

  console.log(result.text);
  const { inputTokens, outputTokens } = result.usage;
  console.error(`(tokens: ${inputTokens} in, ${outputTokens} out)`);
} catch (error) {
  if (controller.signal.aborted) {
    console.error('Cancelled.');
  } else if (APICallError.isInstance(error) && error.statusCode === 401) {
    console.error('The provider rejected the API key.');
  } else {
    console.error('Could not summarise the enquiry:', error);
  }
  process.exitCode = 1;
}
