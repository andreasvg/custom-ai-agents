import { streamText, type LanguageModel } from 'ai';
import { trimToBudget } from './budget.ts';
import { config } from './config.ts';
import type { Message } from './store.ts';

const instructions = `You are the desk assistant for the operations
team at Pickle & Pulley Hire, a UK equipment-hire company with depots
in Leeds, York, Harrogate and Sheffield. Help staff think through
customer enquiries over several turns. Be brief. If you do not have a
fact, say so rather than guessing.`;

export type Timeouts = {
  firstChunkMs: number;
  chunkMs: number;
  totalMs: number;
};

export type ReplyEvent =
  | { type: 'delta'; text: string }
  | {
      type: 'done';
      text: string;
      inputTokens?: number;
      outputTokens?: number;
    }
  | { type: 'failed'; code: 'timeout' | 'incomplete' | 'provider' };

type ReplyOptions = {
  model: LanguageModel;
  history: Message[]; // ends with the new user message
  signal: AbortSignal;
  timeout?: Timeouts;
};

// Turns one streamText call into a small, closed set of events.
// It ends without a final event if the caller aborts.
export async function* streamReply(
  options: ReplyOptions,
): AsyncGenerator<ReplyEvent> {
  const { kept } = trimToBudget(
    options.history,
    config.historyBudget,
  );
  const result = streamText({
    model: options.model,
    instructions,
    messages: kept,
    abortSignal: options.signal,
    timeout: options.timeout ?? config,
    maxRetries: 0,
    onError: () => {}, // errors arrive as stream parts; handled below
  });

  let text = '';
  try {
    for await (const part of result.stream) {
      if (part.type === 'text-delta') {
        text += part.text;
        yield { type: 'delta', text: part.text };
      } else if (part.type === 'error') {
        throw part.error;
      } else if (part.type === 'abort') {
        // Either the caller aborted, or one of our timeouts fired.
        if (!options.signal.aborted) {
          yield { type: 'failed', code: 'timeout' };
        }
        return;
      } else if (part.type === 'finish') {
        if (part.finishReason !== 'stop') {
          yield { type: 'failed', code: 'incomplete' };
        } else {
          yield {
            type: 'done',
            text,
            inputTokens: part.totalUsage.inputTokens,
            outputTokens: part.totalUsage.outputTokens,
          };
        }
      }
    }
  } catch (error) {
    if (options.signal.aborted) return;
    console.error('model stream failed:', error);
    yield { type: 'failed', code: 'provider' };
  }
}
