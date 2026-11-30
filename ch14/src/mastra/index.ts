import { Mastra } from '@mastra/core/mastra';
import { LibSQLStore } from '@mastra/libsql';
import {
  MastraStorageExporter,
  Observability,
} from '@mastra/observability';
import { deskAgent, holdAgent } from '../agents.ts';

export const mastra = new Mastra({
  agents: { deskAgent, holdAgent },
  storage: new LibSQLStore({ id: 'ch14', url: 'file:./mastra.db' }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'pickle-and-pulley',
        exporters: [new MastraStorageExporter()],
      },
    },
  }),
});
