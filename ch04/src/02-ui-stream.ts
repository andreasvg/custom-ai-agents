import {
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from 'ai';
import { chatModel } from './model.ts';

// The AI SDK's own SSE protocol, for comparison with ours.
const result = streamText({
  model: chatModel,
  prompt: 'Reply with the single word: ready',
});

const response = createUIMessageStreamResponse({
  stream: toUIMessageStream({ stream: result.stream }),
});

console.log(
  [...response.headers].map(([k, v]) => `${k}: ${v}`).join('\n'),
);
console.log();
console.log(await response.text());
