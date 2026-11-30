import { randomUUID } from 'node:crypto';
import type { Memory } from '@mastra/memory';
import type { Message } from './scenario.ts';

// Store a finished conversation, as the server would have kept it.
// Messages saved this way are indexed for semantic recall too, if
// the memory has it switched on.
export async function seedThread(
  memory: Memory,
  resourceId: string,
  messages: Message[],
  threadId = randomUUID(),
) {
  await memory.createThread({ threadId, resourceId });
  const start = Date.now() - messages.length * 1000;
  await memory.saveMessages({
    messages: messages.map((m, i) => ({
      id: randomUUID(),
      threadId,
      resourceId,
      role: m.role,
      createdAt: new Date(start + i * 1000),
      content: {
        format: 2 as const,
        parts: [{ type: 'text' as const, text: m.content }],
      },
    })),
  });
  return threadId;
}
