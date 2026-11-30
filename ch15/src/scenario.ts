export type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const say = (role: Message['role'], content: string): Message =>
  ({ role, content });

// A damage dispute, as the server would have stored it. The facts the
// probes ask about sit at the start, the middle and the end.
export const script: Message[] = [
  say('user', 'Hello, I am disputing the £340 damage charge on ' +
    'INV-77810. It relates to booking PPH-20931.'),
  say('assistant', 'Thanks. Which equipment and which depot?'),
  say('user', 'A marquee from Harrogate. Please phone me with ' +
    'updates, not email.'),
  say('assistant', 'Understood. What was the damage said to be?'),
  say('user', 'A bent pole. Your check-out sheet says no defects.'),
  say('assistant', 'Then the signed sheet is your best evidence. ' +
    'The operations manager will review the dispute.'),
  say('user', 'Fine. Can someone call me back?'),
  say('assistant', 'Yes, we will phone you on Thursday.'),
  say('user', 'Good. Please also send me a PDF copy of the sheet.'),
  say('assistant', 'I will ask the depot to send the PDF.'),
  say('user', 'Thank you, that is helpful.'),
  say('assistant', 'You are welcome.'),
];

// `pattern` must match a correct reply.
export const probes = [
  { where: 'start', q: 'Which invoice is this dispute about?',
    pattern: /INV-77810/ },
  { where: 'start', q: 'How much is the charge in dispute?',
    pattern: /340/ },
  { where: 'start', q: 'What is the booking reference?',
    pattern: /PPH-20931/ },
  { where: 'start', q: 'Which depot hired out the marquee?',
    pattern: /Harrogate/i },
  { where: 'middle', q: 'What damage does the customer say was done?',
    pattern: /pole/i },
  { where: 'middle', q: 'When did we promise to phone?',
    pattern: /Thursday/i },
  { where: 'end', q: 'What document did the customer ask us to send?',
    pattern: /sheet|PDF/i },
];

// An earlier, finished conversation that holds a lasting fact.
export const standing: Message[] = [
  say('user', 'We always collect from the Leeds depot ourselves, ' +
    'never delivery, because our van is on site.'),
  say('assistant', 'Noted: collection from Leeds.'),
  say('user', 'Collections must be before 4pm, when the site gate ' +
    'closes.'),
  say('assistant', 'Understood.'),
];
