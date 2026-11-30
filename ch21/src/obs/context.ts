import { AsyncLocalStorage } from 'node:async_hooks';

// Who a piece of work is for. Set once where a job starts; every
// span, usage row and metric below it reads it from here.
export type CallContext = { tenant: string; messageId: string };

export const callContext = new AsyncLocalStorage<CallContext>();
