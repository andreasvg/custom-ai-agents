import { generateText, Output } from 'ai';
import { z } from 'zod';
import { pool } from './db.ts';
import { embedText } from './embed-text.ts';
import { chatModel } from './model.ts';
import type { Message } from './conversation.ts';

export async function remember(
  resourceId: string,
  notes: string[],
  threadId?: string,
) {
  for (const note of notes) {
    await pool.query(
      `INSERT INTO memories (resource_id, note, source_thread, embedding)
       VALUES ($1, $2, $3, $4::halfvec)`,
      [resourceId, note, threadId ?? null, await embedText(note)],
    );
  }
}

export const forget = (resourceId: string, id: number) =>
  pool.query('DELETE FROM memories WHERE resource_id = $1 AND id = $2',
    [resourceId, id]);

// After a conversation, distil what is worth keeping. Most
// conversations yield no note, and an empty list is a valid answer.
export async function distil(messages: Message[]): Promise<string[]> {
  const { output } = await generateText({
    model: chatModel,
    instructions:
      'Extract durable facts about the customer from this conversation ' +
      'that would help a future conversation: preferences, standing ' +
      'arrangements, decisions. One short sentence each, with ' +
      'identifiers, as plain sentences without labels. Skip anything ' +
      'about a single transaction that is ' +
      'finished. Return an empty list if nothing qualifies.',
    prompt: messages.map((m) => `${m.role}: ${m.content}`).join('\n'),
    output: Output.object({
      schema: z.object({ notes: z.array(z.string()).max(5) }),
    }),
  });
  return output.notes;
}
