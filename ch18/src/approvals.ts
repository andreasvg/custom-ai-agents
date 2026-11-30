import { generateText, type ModelMessage } from 'ai';

type Settings = Omit<Parameters<typeof generateText>[0], 'messages'>;

/**
 * Chapter 7's approval round trip: run, answer any approval request
 * with `approve`, run again. Returns the final text.
 */
export async function askWithApproval(
  settings: Settings,
  prompt: string,
  approve: boolean,
) {
  const messages: ModelMessage[] = [{ role: 'user', content: prompt }];
  const first = await generateText({ ...settings, messages } as never);
  messages.push(...first.responseMessages);
  for (const part of first.content) {
    if (part.type !== 'tool-approval-request') continue;
    console.log('approval needed:', JSON.stringify(part.toolCall.input));
    messages.push({
      role: 'tool',
      content: [
        {
          type: 'tool-approval-response',
          approvalId: part.approvalId,
          approved: approve,
          reason: approve ? undefined : 'Operations manager said no.',
        },
      ],
    });
  }
  const second = await generateText({ ...settings, messages } as never);
  return second.text;
}
