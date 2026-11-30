import { APICallError, RetryError, generateText } from 'ai';
import { chatModel } from './model.ts';

async function attempt(label: string, timeoutMs: number) {
  try {
    const { text } = await generateText({
      model: chatModel,
      prompt: 'Name three things a hire depot does each morning.',
      maxRetries: 2,
      timeout: timeoutMs,
    });
    console.log(`${label}: ok (${text.length} chars)`);
  } catch (error) {
    console.log(`${label}: failed`);
    describe(error);
  }
}

function describe(error: unknown) {
  if (RetryError.isInstance(error)) {
    console.log('  gave up after retries:', error.reason);
    error = error.lastError;
  }
  if (APICallError.isInstance(error)) {
    console.log('  HTTP status:', error.statusCode);
    console.log('  retryable:', error.isRetryable);
  } else if (error instanceof Error) {
    console.log(`  ${error.name}: ${error.message}`);
  }
}

await attempt('generous timeout', 30_000);
await attempt('impossible timeout', 1);
