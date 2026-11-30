import { Agent } from '@mastra/core/agent';
import { toolsFor } from './boundaries.ts';
import { instructions, session } from './desk.ts';
import { chatModel } from './model.ts';

// A subagent's `description` is what the supervisor reads when it
// decides whom to delegate to, so it states scope in one sentence.
export const triageAgent = new Agent({
  id: 'triage-agent',
  name: 'Triage',
  description:
    'Classifies an enquiry: which specialists it needs and whether a ' +
    'person must decide. Has no tools and no data.',
  instructions: `You triage customer enquiries for Pickle & Pulley
Hire. Reply in two short lines. Line 1, NEEDS: bookings, policy, both,
or none. Bookings means a booking, the account or stock; policy means
the terms of hire. Line 2, PERSON: yes only if the customer asks us to
decide or do something that needs staff (refund, compensation,
exception, cancellation, change) or complains about damage or service.
Questions about status, cost, rules or availability are PERSON: no.`,
  model: chatModel,
});

export const bookingsAgent = new Agent({
  id: 'bookings-agent',
  name: 'Bookings',
  description:
    'Looks up the customer\'s bookings and account, and checks stock ' +
    'by depot, equipment and dates. Knows nothing about policy.',
  instructions: `${instructions}\nYou answer only from bookings and
stock. Report facts with their numbers and dates. If a question needs
the terms of hire, say so and do not guess.`,
  model: chatModel,
  tools: toolsFor('bookings', session),
});

export const policyAgent = new Agent({
  id: 'policy-agent',
  name: 'Policy',
  description:
    'Answers questions about the public terms of hire: deposits, ' +
    'cancellation and changes, damage waiver, delivery, safety. ' +
    'Cannot see any booking or account.',
  instructions: `You answer questions about Pickle & Pulley Hire's
terms of hire using searchPolicy only. Quote the rule with its
numbers. If the search returns nothing relevant, say you cannot find
a rule; do not guess. You cannot see any booking: if the answer
depends on one, state the rule and say what is needed.`,
  model: chatModel,
  tools: toolsFor('policy', session),
});
