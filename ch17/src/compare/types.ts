/** What either approach hands back for one enquiry. */
export type Outcome = {
  kind: 'reply' | 'handover' | 'none';
  text: string; // the reply, or the reason for the hand-over
  modelCalls: number; // the supervisor's own steps; see `delegations`
  toolCalls: number; // every tool call, including inside specialists
  tokens: number; // every model call, including inside specialists
  delegations?: Delegation[];
};

/** One hop from the supervisor to a specialist, as recorded. */
export type Delegation = {
  agent: string;
  prompt: string; // exactly what the supervisor sent
  reply: string; // exactly what came back
  tokens: number;
  toolCalls: string[];
};
