import { generateText } from 'ai';
import { chatModel } from './model.ts';

const prompt =
  'Suggest a name for a scissor lift. Reply with the name only.';

// Same prompt, three calls: how much does the output vary?
for (let i = 1; i <= 3; i++) {
  const { text, warnings } = await generateText({
    model: chatModel,
    prompt,
    temperature: 0,
  });
  const ignored = (warnings ?? []).map((w) => w.type);
  console.log(`run ${i}: ${text}`, ignored.length ? ignored : '');
}

// A deliberately tight output budget, and no instructions.
const short = await generateText({
  model: chatModel,
  prompt: 'Explain the hire process in detail.',
  maxOutputTokens: 40,
});
console.log('finish reason:', short.finishReason);
console.log('text:', JSON.stringify(short.text));
