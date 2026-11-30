import { generateText } from 'ai';
import { mockProvider } from './mock.ts';
import { callContext } from './obs/context.ts';
import { startTracing } from './obs/tracing.ts';

const stop = startTracing('ch21-demo');
const { model } = mockProvider({ latencyMs: 50 });

await callContext.run(
  { tenant: 'hirewell.example', messageId: 'm-1' },
  () =>
    generateText({
      model,
      instructions: 'Classify the enquiry.',
      prompt: 'PPH-20931: lift damaged, ring 07700 900123 or a@b.example',
    }),
);
await stop();
