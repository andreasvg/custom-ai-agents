import { generateText, isStepCount, type ModelMessage } from 'ai';
import { holds } from './data/fixture.ts';
import { instructions, session } from './desk.ts';
import { chatModel } from './model.ts';
import { deskApproval, deskTools } from './tools/index.ts';

// Stand-in for a person at the operations desk. Run with `approve`
// to say yes; anything else says no.
const approve = process.argv[2] === 'approve';

const settings = {
  model: chatModel,
  instructions,
  tools: deskTools(session),
  toolApproval: deskApproval,
  stopWhen: isStepCount(4),
};

const messages: ModelMessage[] = [
  {
    role: 'user',
    content: 'Please hold one generator at Leeds for 15-18 Dec.',
  },
];

const first = await generateText({ ...settings, messages });
console.log('stopped by:', first.stoppedBy);
messages.push(...first.responseMessages);

const requests = first.content.filter(
  (part) => part.type === 'tool-approval-request',
);
for (const request of requests) {
  const { toolName, input } = request.toolCall;
  console.log('approval needed:', toolName, JSON.stringify(input));
  console.log('holds so far:', holds.length);
  messages.push({
    role: 'tool',
    content: [
      {
        type: 'tool-approval-response',
        approvalId: request.approvalId,
        approved: approve,
        reason: approve ? undefined : 'Operations manager said no.',
      },
    ],
  });
}

if (requests.length > 0) {
  const second = await generateText({ ...settings, messages });
  console.log(second.text);
  console.log('holds now:', holds.length);
}
