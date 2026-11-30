import { Agent } from '@mastra/core/agent';
import { instructions, session } from './desk.ts';
import { chatModel } from './model.ts';
import { answerTools, deskTools } from './tools/index.ts';

export const deskAgent = new Agent({
  id: 'desk-agent',
  name: 'Desk agent',
  instructions,
  model: chatModel,
  tools: answerTools(session),
});

// The same agent plus placeHold, which waits for approval.
export const holdAgent = new Agent({
  id: 'hold-agent',
  name: 'Hold agent',
  instructions,
  model: chatModel,
  tools: deskTools(session),
});
