import { generateText } from 'ai';
import { instructions, session } from './desk.ts';
import { chatModel } from './model.ts';
import { deskTools, readOnlyTools } from './tools/index.ts';

// Tool definitions are input tokens on every call. Measure them.
const sets = {
  'no tools': undefined,
  'three read-only tools': readOnlyTools(session),
  'four tools': deskTools(session),
};

for (const [label, tools] of Object.entries(sets)) {
  const { usage } = await generateText({
    model: chatModel,
    instructions,
    tools,
    prompt: 'Reply with the single word: ready.',
  });
  console.log(`${label.padEnd(22)} input tokens: ${usage.inputTokens}`);
}
