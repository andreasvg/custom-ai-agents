/** What either approach hands back for one enquiry. */
export type Outcome = {
  kind: 'reply' | 'handover' | 'none';
  text: string; // the reply, or the reason for the hand-over
  modelCalls: number;
  toolCalls: number;
  tokens: number;
};
