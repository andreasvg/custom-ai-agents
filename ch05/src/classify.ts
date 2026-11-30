import { generateText, NoObjectGeneratedError, Output } from 'ai';
import type { LanguageModel } from 'ai';
import { instructions } from './instructions.ts';
import { checkEntities, sampleDirectory } from './rules.ts';
import type { Directory } from './rules.ts';
import { classificationSchema } from './schema.ts';
import type { Classification, TriageResult } from './schema.ts';

export interface ClassifyOptions {
  model?: LanguageModel;
  directory?: Directory;
  confidenceThreshold?: number;
  maxAttempts?: number;
  abortSignal?: AbortSignal;
}

// Ask the model, retrying with the rejection reason if its reply fails
// validation. Returns the classification, or the last error message.
async function ask(
  enquiry: string,
  model: LanguageModel,
  maxAttempts: number,
  abortSignal?: AbortSignal,
): Promise<{ value: Classification } | { error: string }> {
  let prompt = `<enquiry>\n${enquiry}\n</enquiry>`;
  let error = 'no attempt made';
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const { output } = await generateText({
        model,
        instructions,
        prompt,
        output: Output.object({ schema: classificationSchema }),
        maxOutputTokens: 1_000,
        abortSignal,
      });
      return { value: output };
    } catch (caught) {
      if (!NoObjectGeneratedError.isInstance(caught)) throw caught;
      error = `${caught.message} (${caught.finishReason})`;
      prompt += `\n\nYour previous reply was rejected: ${error}`;
    }
  }
  return { error };
}

export async function classifyEnquiry(
  enquiry: string,
  options: ClassifyOptions = {},
): Promise<TriageResult> {
  const {
    directory = sampleDirectory,
    confidenceThreshold = 0.7,
    maxAttempts = 2,
    abortSignal,
  } = options;
  const model =
    options.model ?? (await import('./model.ts')).chatModel;

  const asked = await ask(enquiry, model, maxAttempts, abortSignal);
  if ('error' in asked) {
    return {
      status: 'needs_person',
      reason: 'invalid_output',
      detail: asked.error,
    };
  }
  const classification = asked.value;

  const issues = checkEntities(
    enquiry,
    classification.entities,
    directory,
  );
  if (issues.length > 0) {
    return {
      status: 'needs_person',
      reason: 'failed_checks',
      detail: issues.join('; '),
      classification,
    };
  }
  if (classification.category === 'other') {
    return {
      status: 'needs_person',
      reason: 'unclassifiable',
      detail: classification.rationale,
      classification,
    };
  }
  if (classification.confidence < confidenceThreshold) {
    return {
      status: 'needs_person',
      reason: 'low_confidence',
      detail: `confidence ${classification.confidence}`,
      classification,
    };
  }
  return { status: 'classified', classification };
}
