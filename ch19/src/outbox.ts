// Stand-in for the mail system: every "sent" email lands here.
export type Email = { to: string; subject: string; body: string };
export const outbox: Email[] = [];
