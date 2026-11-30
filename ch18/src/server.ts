import { serve } from '@hono/node-server';
import { createMcpHonoApp } from '@modelcontextprotocol/hono';
import {
  createMcpHandler,
  getOAuthProtectedResourceMetadataUrl,
  oauthMetadataResponse,
  requireBearerAuth,
} from '@modelcontextprotocol/server';
import { verifier } from './auth/verifier.ts';
import { bookingsServer } from './bookings-server.ts';
import { ports, urls } from './ports.ts';

const resource = new URL(urls.mcp);
const gate = requireBearerAuth({
  verifier,
  requiredScopes: ['bookings:read'],
  expectedResource: resource, // refuse tokens minted for another server
  resourceMetadataUrl: getOAuthProtectedResourceMetadataUrl(resource),
});

// What a client reads, after a 401, to find the authorisation server.
const discovery = {
  resourceServerUrl: resource,
  scopesSupported: ['bookings:read', 'holds:write'],
  oauthMetadata: {
    issuer: urls.issuer,
    authorization_endpoint: `${urls.issuer}/authorize`,
    token_endpoint: `${urls.issuer}/token`,
    response_types_supported: ['code'],
  },
};

export function startBookingsServer() {
  const handler = createMcpHandler(bookingsServer, { legacy: 'reject' });
  const app = createMcpHonoApp(); // adds DNS-rebinding protection
  app.all('/.well-known/*', (c) => {
    return oauthMetadataResponse(c.req.raw, discovery) ?? c.notFound();
  });
  app.all('/mcp', async (c) => {
    const auth = await gate(c.req.raw);
    if (auth instanceof Response) return auth; // 401 or 403 challenge
    return handler.fetch(c.req.raw, {
      authInfo: auth,
      // Set by createMcpHonoApp, which has already read the body.
      parsedBody: c.get('parsedBody' as never) as unknown,
    });
  });
  const hostname = '127.0.0.1';
  return serve({ fetch: app.fetch, port: ports.mcp, hostname });
}
