import { isStepCount } from 'ai';
import { instructions, session } from './desk.ts';
import { runLoop } from './loop.ts';
import { chatModel } from './model.ts';
import { readOnlyTools } from './tools/index.ts';
import { traceStep } from './trace.ts';

const result = await runLoop({
  model: chatModel,
  instructions,
  tools: readOnlyTools(session),
  messages: [
    {
      role: 'user',
      content:
        'Is booking PPH-20931 confirmed? And is another scissor ' +
        'lift free at York for the same dates?',
    },
  ],
  stopWhen: [isStepCount(6)],
  onStep: traceStep,
});

console.log('stopped by:', result.stoppedBy);
console.log('messages in history:', result.messages.length);
console.log(result.text);
