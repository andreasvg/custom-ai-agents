import { setTimeout as sleep } from 'node:timers/promises';
import { APICallError, wrapLanguageModel } from 'ai';
import type { LanguageModel } from 'ai';

// How long the provider asked us to wait, if it said.
function retryAfterMs(error: APICallError): number {
  const headers = error.responseHeaders ?? {};
  const ms = Number(headers['retry-after-ms']);
  if (Number.isFinite(ms)) return ms;
  const seconds = Number(headers['retry-after']);
  return Number.isFinite(seconds) ? seconds * 1000 : 1000;
}

// Caps model calls in flight, and pauses every caller for a while
// when the provider answers 429.
export class Gate {
  active = 0;
  // 429s seen so far; the metrics module reads it (Chapter 21).
  rateLimited = 0;
  #waiting: Array<() => void> = [];
  #pausedUntil = 0;

  limit: number;
  constructor(limit: number) {
    this.limit = limit;
  }

  async run<T>(call: () => PromiseLike<T>): Promise<T> {
    for (;;) {
      const pause = this.#pausedUntil - Date.now();
      if (pause > 0) await sleep(pause);
      else if (this.active >= this.limit) {
        await new Promise<void>((wake) => this.#waiting.push(wake));
      } else break;
    }
    this.active++;
    try {
      return await call();
    } catch (error) {
      if (APICallError.isInstance(error) && error.statusCode === 429) {
        this.rateLimited++;
        const wait = retryAfterMs(error);
        const until = Date.now() + wait;
        this.#pausedUntil = Math.max(this.#pausedUntil, until);
      }
      throw error;
    } finally {
      this.active--;
      this.#waiting.shift()?.();
    }
  }
}

// The AI SDK retries a failed call by calling the model again, so a
// retry queues for a slot like any other call.
export function limitModel(model: LanguageModel, gate: Gate) {
  return wrapLanguageModel({
    model: model as Exclude<LanguageModel, string>,
    middleware: {
      wrapGenerate: ({ doGenerate }) => gate.run(doGenerate),
    },
  });
}
