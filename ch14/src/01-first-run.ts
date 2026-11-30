import { deskAgent } from './agents.ts';

const result = await deskAgent.generate(
  'Is booking PPH-20931 confirmed? And is another scissor lift ' +
    'free at York for the same dates?',
);
console.log(result.text);
console.log(result.finishReason, result.steps.length, 'steps');
console.log(result.toolCalls.map((c) => c.payload.toolName));
console.log('tokens:', result.totalUsage.totalTokens);
