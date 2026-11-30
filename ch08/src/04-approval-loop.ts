import { isStepCount, ToolLoopAgent, type ModelMessage } from 'ai';
import { holds } from './data/fixture.ts';
import { instructions, session } from './desk.ts';
import { loopDetected } from './detect.ts';
import { chatModel } from './model.ts';
import { deskApproval, deskTools } from './tools/index.ts';
import { traceStep } from './trace.ts';

// Stand-in for a person: `node src/04-approval-loop.ts deny` says no.
const approve = process.argv[2] !== 'deny';

const agent = new ToolLoopAgent({
  model: chatModel,
  instructions,
  tools: deskTools(session),
  toolApproval: deskApproval,
  stopWhen: [isStepCount(8), loopDetected],
  onStepEnd: traceStep,
});

const messages: ModelMessage[] = [
  {
    role: 'user',
    content:
      'Hold one generator at Leeds for 15-18 Dec, then tell me how ' +
      'many generators are still free at Leeds for those dates.',
  },
];

for (let round = 1; ; round++) {
  const result = await agent.generate({ messages });
  messages.push(...result.responseMessages);
  console.log(`round ${round}: stopped by ${result.stoppedBy}`);

  const requests = result.content.filter(
    (part) => part.type === 'tool-approval-request',
  );
  if (result.stoppedBy !== 'approval' || requests.length === 0) {
    console.log(result.text);
    break;
  }
  // The run is over; nothing is waiting. Days could pass here.
  for (const request of requests) {
    const { input } = request.toolCall;
    console.log('asking a person:', JSON.stringify(input));
    messages.push({
      role: 'tool',
      content: [
        {
          type: 'tool-approval-response',
          approvalId: request.approvalId,
          approved: approve,
          reason: approve ? undefined : 'Not today.',
        },
      ],
    });
  }
}
console.log('holds placed:', holds.length);
