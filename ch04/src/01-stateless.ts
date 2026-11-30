import { generateText } from 'ai';
import { chatModel } from './model.ts';

const instructions =
  'You are the desk assistant for Pickle & Pulley Hire. ' +
  'Answer in one short sentence.';
const opening =
  'Booking PPH-20931 is a scissor lift, collected from York depot.';
const question = 'Which depot is that booking collected from?';

const first = await generateText({
  model: chatModel,
  instructions,
  prompt: opening,
});
console.log('turn 1:', first.text);

// A second call that sends only the new question.
const forgetful = await generateText({
  model: chatModel,
  instructions,
  prompt: question,
});
console.log('no history:', forgetful.text);

// The same question, with the earlier turns sent again.
const informed = await generateText({
  model: chatModel,
  instructions,
  messages: [
    { role: 'user', content: opening },
    { role: 'assistant', content: first.text },
    { role: 'user', content: question },
  ],
});
console.log('with history:', informed.text);
console.log(
  'input tokens:',
  forgetful.usage.inputTokens,
  'vs',
  informed.usage.inputTokens,
);
