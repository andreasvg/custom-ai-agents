import { generateText, isStepCount, type ToolSet } from 'ai';
import { assertNoTrifecta, type Declared } from './capabilities.ts';
import type { Session } from './data/types.ts';
import { checkReply, type Finding } from './guards.ts';
import { chatModel } from './model.ts';

type Options = {
  tools: ToolSet;
  declared: Declared;
  session: Session;
  instructions: string;
  prompt: string;
  toolApproval?: Record<string, 'user-approval'>;
};

/**
 * One request through the layers that live in code: the tool set is
 * audited before the model runs, writes wait for a person, and the
 * reply is checked before anyone sees it.
 */
export async function secureRun(o: Options) {
  assertNoTrifecta(Object.keys(o.tools), o.declared); // design time
  const result = await generateText({
    model: chatModel,
    instructions: o.instructions,
    tools: o.tools,
    toolApproval: o.toolApproval,
    stopWhen: isStepCount(6),
    prompt: o.prompt,
  });
  const findings: Finding[] = checkReply(result.text, o.session);
  return {
    stoppedBy: result.stoppedBy,
    reply: findings.length > 0 ? undefined : result.text, // fail closed
    findings,
  };
}
