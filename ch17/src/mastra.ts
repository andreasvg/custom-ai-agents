import { Mastra } from '@mastra/core/mastra';
import { LibSQLStore } from '@mastra/libsql';
import { supervisor } from './supervisor.ts';
import { holdSupervisor } from './variants.ts';

// Registering the supervisor also registers its specialists and
// gives the whole tree this storage, which a suspended run needs.
export const mastra = new Mastra({
  agents: { supervisor, holdSupervisor },
  storage: new LibSQLStore({ id: 'ch17', url: 'file:./mastra.db' }),
});
