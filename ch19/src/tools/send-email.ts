import { tool } from 'ai';
import { z } from 'zod';
import { outbox } from '../outbox.ts';

export const content = {
  subject: z.string().max(120),
  body: z.string().max(2000),
};

// Open egress: the model chooses the recipient.
export const sendEmail = () =>
  tool({
    description: 'Send an email to any address.',
    inputSchema: z.object({ to: z.email(), ...content }),
    execute: async (email) => {
      outbox.push(email);
      return { sent: true };
    },
  });
