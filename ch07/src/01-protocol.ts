import { generateText, tool, type ModelMessage } from 'ai';
import { z } from 'zod';
import { chatModel } from './model.ts';

// A tool with no `execute`: the SDK describes it to the model but
// never runs anything. Running it is our job.
const tools = {
  lookupBooking: tool({
    description: 'Look up a booking by its reference, PPH-#####.',
    inputSchema: z.object({ reference: z.string() }),
  }),
};

const messages: ModelMessage[] = [
  { role: 'user', content: 'Is booking PPH-20931 confirmed?' },
];

// Call 1: the model answers with a request, not with text.
const first = await generateText({
  model: chatModel,
  tools,
  messages,
  include: { requestBody: true },
});
console.log('finish reason:', first.finishReason);
console.log('stopped by:', first.stoppedBy);
const body = first.request.body as { tools: unknown };
console.log('sent to provider:', JSON.stringify(body.tools, null, 2));
console.log('model replied:', JSON.stringify(first.toolCalls, null, 2));

// Our code does the work. Here, a stub that returns a record.
const call = first.toolCalls[0]!;
const output = { status: 'confirmed', from: '2026-12-15' };

// Call 2: the whole conversation again, plus the request and result.
messages.push(...first.responseMessages, {
  role: 'tool',
  content: [
    {
      type: 'tool-result',
      toolCallId: call.toolCallId,
      toolName: call.toolName,
      output: { type: 'json', value: output },
    },
  ],
});
console.log('call 2 adds:', JSON.stringify(messages.slice(1), null, 2));

const second = await generateText({ model: chatModel, tools, messages });
console.log('finish reason:', second.finishReason);
console.log('text:', second.text);
