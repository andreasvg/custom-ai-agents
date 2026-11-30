import { generateText } from 'ai';
import { estimateTokens, trimToBudget } from './budget.ts';
import { chatModel } from './model.ts';
import type { Message } from './store.ts';

const say = (role: Message['role'], content: string): Message => ({
  role,
  content,
});

// A conversation as the server would have stored it.
const history = [
  say(
    'user',
    'Customer disputes the £340 damage charge on INV-77810 ' +
      '(booking PPH-20931, a marquee hired in Harrogate).',
  ),
  say(
    'assistant',
    'Do they say the damage was there before the hire?',
  ),
  say(
    'user',
    'Yes, a bent pole. Our check-out sheet says no defects.',
  ),
  say(
    'assistant',
    'Then the signed sheet is our main evidence. Ask ' +
      'the depot for it, and for any collection photographs.',
  ),
  say('user', 'Depot has the signed sheet but no photographs.'),
  say(
    'assistant',
    'Weaker than both. The operations manager should ' +
      'decide on a partial refund.',
  ),
  say('user', 'Fine. I will pass that on.'),
];
const question = say('user', 'Which invoice and booking is this?');
const instructions =
  'You are the desk assistant for Pickle & Pulley Hire. ' +
  'Answer in one sentence. If you lack a fact, say so.';

async function ask(label: string, messages: Message[], extra = '') {
  const { text, usage } = await generateText({
    model: chatModel,
    instructions: instructions + extra,
    messages,
  });
  console.log(`${label} (${usage.inputTokens} input tokens)`);
  console.log(`  ${text}`);
}

const all = [...history, question];
const estimate = all.reduce(
  (n, m) => n + estimateTokens(m.content),
  0,
);
console.log('estimated tokens in full history:', estimate);
const { kept, dropped } = trimToBudget(all, 60);
console.log('trimmed to a budget of 60, dropped messages:', dropped);

await ask('full history', all);
await ask('naive trim', kept);
await ask(
  'trim + pinned facts',
  kept,
  ' Pinned facts: invoice INV-77810, booking PPH-20931.',
);
