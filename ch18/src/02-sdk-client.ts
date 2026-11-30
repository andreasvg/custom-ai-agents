import {
  Client,
  ClientCredentialsProvider,
  StreamableHTTPClientTransport,
} from '@modelcontextprotocol/client';
import { startAuthServer } from './auth/auth-server.ts';
import { urls } from './ports.ts';
import { startBookingsServer } from './server.ts';
import { tracingFetch } from './trace.ts';

const servers = [startAuthServer(), startBookingsServer()];

async function connect(clientId: string, clientSecret: string) {
  const client = new Client(
    { name: 'desk-client', version: '1.0.0' },
    { versionNegotiation: { mode: 'auto' } },
  );
  await client.connect(
    new StreamableHTTPClientTransport(new URL(urls.mcp), {
      fetch: tracingFetch,
      authProvider: new ClientCredentialsProvider({
        clientId,
        clientSecret,
        expectedIssuer: urls.issuer,
      }),
    }),
  );
  return client;
}

const client = await connect('desk-assistant', 'demo-secret-1');
console.log('era:', client.getProtocolEra());
const { tools } = await client.listTools();
console.log(tools.map((t) => t.name).join(', '));
const found = await client.callTool({
  name: 'checkAvailability',
  arguments: {
    depot: 'Leeds',
    equipment: 'generator',
    from: '2026-12-15',
    to: '2026-12-18',
  },
});
console.log(found.structuredContent);

// A token without the `holds:write` scope cannot place a hold.
console.log('--- read-only client');
const viewer = await connect('desk-viewer', 'demo-secret-2');
try {
  await viewer.callTool({
    name: 'placeHold',
    arguments: {
      depot: 'Leeds',
      equipment: 'generator',
      quantity: 1,
      from: '2026-12-15',
      to: '2026-12-18',
    },
  });
} catch (error) {
  console.log(String(error));
}

await Promise.all([client.close(), viewer.close()]);
servers.forEach((s) => s.close());
