import { generateText } from 'ai';
import { chatModel } from './model.ts';

const prompt =
  'A customer hires a scissor lift from Tuesday to Friday inclusive ' +
  'at £95 per day, plus £60 delivery and £60 collection. ' +
  'What is the total? Reply with the number only.';

for (const reasoning of ['none', 'low', 'high'] as const) {
  const { text, usage } = await generateText({
    model: chatModel,
    prompt,
    reasoning,
  });
  const thinking = usage.outputTokenDetails.reasoningTokens;
  console.log(
    `${reasoning.padEnd(4)}  answer: ${text.padEnd(5)}` +
      `output tokens: ${usage.outputTokens} (reasoning: ${thinking})`,
  );
}
