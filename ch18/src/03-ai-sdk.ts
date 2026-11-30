import { createMCPClient } from '@ai-sdk/mcp';
import { isStepCount } from 'ai';
import { askWithApproval } from './approvals.ts';
import { startAuthServer } from './auth/auth-server.ts';
import { holds } from './data/fixture.ts';
import { instructions } from './desk.ts';
import { chatModel } from './model.ts';
import { urls } from './ports.ts';
import { startBookingsServer } from './server.ts';
import { fetchToken } from './token.ts';

const approve = process.argv[2] === 'approve';
const servers = [startAuthServer(), startBookingsServer()];

const token = await fetchToken(
  'desk-assistant',
  'demo-secret-1',
  'bookings:read holds:write',
);
const mcp = await createMCPClient({
  transport: {
    type: 'http',
    url: urls.mcp,
    headers: { authorization: `Bearer ${token}` },
  },
});
console.log('protocol:', mcp.initializeResult.protocolVersion);
const tools = await mcp.tools();

const text = await askWithApproval(
  {
    model: chatModel,
    instructions,
    tools,
    toolApproval: { placeHold: 'user-approval' },
    stopWhen: isStepCount(5),
  },
  'Please hold one generator at Leeds for 15-18 Dec.',
  approve,
);
console.log(text);
console.log('holds on the server:', holds.length);

await mcp.close();
servers.forEach((s) => s.close());
