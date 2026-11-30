import {
  generateText,
  type LanguageModel,
  type ModelMessage,
  type StepResult,
  type StopCondition,
  type StoppedBy,
  type ToolApprovalConfiguration,
  type ToolSet,
} from 'ai';

export type LoopOptions<TOOLS extends ToolSet> = {
  model: LanguageModel;
  instructions: string;
  tools: TOOLS;
  messages: ModelMessage[];
  stopWhen: Array<StopCondition<TOOLS, any>>;
  toolApproval?: ToolApprovalConfiguration<TOOLS, any>;
  abortSignal?: AbortSignal;
  onStep?: (step: StepResult<TOOLS, any>, n: number) => void;
};

/** The agent loop, written out: one model call per turn. */
export async function runLoop<TOOLS extends ToolSet>(
  options: LoopOptions<TOOLS>,
) {
  const { stopWhen, onStep, ...settings } = options;
  const messages = [...options.messages];
  const steps: Array<StepResult<TOOLS, any>> = [];

  while (true) {
    // The default stopWhen, isStepCount(1), makes this a single step.
    const turn = await generateText({ ...settings, messages });
    messages.push(...turn.responseMessages);
    steps.push(turn.finalStep);
    onStep?.(turn.finalStep, steps.length);

    // The model answered, or needs a person, or called a tool
    // that we never gave an `execute`: the SDK says so.
    if (turn.stoppedBy !== 'stop-condition') {
      const stoppedBy: StoppedBy = turn.stoppedBy ?? 'model';
      return { stoppedBy, text: turn.text, steps, messages };
    }
    // Otherwise the model asked for tools, which have now run.
    // Our own stop conditions get their say before the next call.
    for (const stop of stopWhen) {
      if (await stop({ steps })) {
        const stoppedBy = 'stop-condition' as const;
        return { stoppedBy, text: '', steps, messages };
      }
    }
  }
}
