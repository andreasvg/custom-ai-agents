import { generateText, isStepCount } from 'ai';
import { chatModel } from './model.ts';
import { instructions, session } from './desk.ts';
import { readOnlyTools } from './tools/index.ts';

const result = await generateText({
  model: chatModel,
  instructions,
  tools: readOnlyTools(session),
  stopWhen: isStepCount(4), // a ceiling; Chapter 8 explains the loop
  prompt:
    'Is booking PPH-20931 confirmed? And is another scissor lift ' +
    'free at York for the same dates?',
});

for (const [i, step] of result.steps.entries()) {
  console.log(`step ${i + 1}: ${step.finishReason}`);
  for (const call of step.toolCalls) {
    console.log('  call  ', call.toolName, JSON.stringify(call.input));
  }
  for (const r of step.toolResults) {
    console.log('  result', JSON.stringify(r.output).slice(0, 110));
  }
}
console.log('---');
console.log(result.text);
console.log('total tokens:', result.usage.totalTokens);
