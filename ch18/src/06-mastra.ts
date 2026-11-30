import { Agent } from '@mastra/core/agent';
import { MCPClient } from '@mastra/mcp';
import { startAuthServer } from './auth/auth-server.ts';
import { instructions } from './desk.ts';
import { chatModel } from './mastra-model.ts';
import { urls } from './ports.ts';
import { startBookingsServer } from './server.ts';
import { fetchToken } from './token.ts';

const servers = [startAuthServer(), startBookingsServer()];
const token = await fetchToken(
  'desk-assistant',
  'demo-secret-1',
  'bookings:read holds:write',
);

const mcp = new MCPClient({
  id: 'desk-mcp',
  servers: {
    bookings: {
      url: new URL(urls.mcp),
      requestInit: { headers: { authorization: `Bearer ${token}` } },
      allowedHosts: [new URL(urls.mcp).host],
      requireToolApproval: ({ toolName }) => toolName === 'placeHold',
    },
  },
});

const tools = await mcp.listTools();
console.log('tools:', Object.keys(tools).join(', '));

const agent = new Agent({
  id: 'mcp-desk-agent',
  name: 'Desk agent over MCP',
  instructions,
  model: chatModel,
  tools,
});

const status = await agent.generate('Where is booking PPH-20877?');
console.log(status.text);

const hold = await agent.generate(
  'Please hold one generator at Leeds for 15-18 Dec.',
);
console.log(hold.finishReason, hold.suspendPayload?.toolName);

await mcp.disconnect();
servers.forEach((s) => s.close());
