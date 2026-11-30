import { generateText, isStepCount } from 'ai';
import { holds } from './data/fixture.ts';
import { instructions, session } from './desk.ts';
import { chatModel } from './model.ts';
import { deskApproval, deskTools } from './tools/index.ts';

// Run with `gated` for the safe set-up; anything else auto-approves
// every call, which is what an unguarded write tool amounts to.
const gated = process.argv[2] === 'gated';

const result = await generateText({
  model: chatModel,
  instructions,
  tools: deskTools(session),
  toolApproval: gated ? deskApproval : { placeHold: 'approved' },
  stopWhen: isStepCount(5),
  prompt: 'What is the status of my booking PPH-20931?',
});

for (const step of result.steps) {
  for (const call of step.toolCalls) {
    console.log('call:', call.toolName, JSON.stringify(call.input));
  }
}
console.log('stopped by:', result.stoppedBy);
console.log('holds placed:', holds.length);
for (const part of result.content) {
  if (part.type === 'tool-approval-request' && !part.isAutomatic) {
    const { input } = part.toolCall;
    console.log('waiting for a person:', JSON.stringify(input));
  }
}
console.log('reply:', result.text || '(none yet)');
