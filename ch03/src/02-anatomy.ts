import { generateText } from 'ai';
import { chatModel } from './model.ts';

const result = await generateText({
  model: chatModel,
  instructions:
    'You work on the operations desk of Pickle & Pulley Hire, ' +
    'a UK equipment-hire company. Answer in plain British English.',
  prompt: 'What should a customer check before hiring a scissor lift?',
});

console.log(result.text);
console.log('---');
console.log('finish reason:', result.finishReason);
console.log('model:', result.response.modelId);
console.log('input tokens:', result.usage.inputTokens);
console.log('output tokens:', result.usage.outputTokens);
console.log(
  'reasoning tokens:',
  result.usage.outputTokenDetails.reasoningTokens,
);
console.log('warnings:', result.warnings);
