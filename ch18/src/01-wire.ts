import { startAuthServer } from './auth/auth-server.ts';
import { urls } from './ports.ts';
import { startBookingsServer } from './server.ts';
import { fetchToken } from './token.ts';

const servers = [startAuthServer(), startBookingsServer()];

// Ask for a token the way any OAuth client would.
const access = await fetchToken(
  'desk-assistant',
  'demo-secret-1',
  'bookings:read',
);

async function rpc(
  method: string,
  params: object,
  token?: string,
  version = '2026-07-28',
) {
  const response = await fetch(urls.mcp, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'mcp-method': method,
      'mcp-protocol-version': version,
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const body = (await response.text()).slice(0, 120);
  const session = response.headers.get('mcp-session-id');
  console.log(`${method}: ${response.status} session=${session}`);
  console.log(' ', body);
  const challenge = response.headers.get('www-authenticate');
  if (challenge) console.log('  challenge:', challenge);
  return response;
}

// Every request names the protocol version and the client, and nothing
// came before it: there is no handshake and no session.
const _meta = {
  'io.modelcontextprotocol/protocolVersion': '2026-07-28',
  'io.modelcontextprotocol/clientInfo': { name: 'curl', version: '0' },
  'io.modelcontextprotocol/clientCapabilities': {},
};

await rpc('tools/list', { _meta });
await rpc('tools/list', { _meta }, access);

// A 2025-era client opens with `initialize`. This server refuses it.
const old = { protocolVersion: '2025-11-25' };
await rpc('initialize', old, access, '2025-11-25');

servers.forEach((s) => s.close());
