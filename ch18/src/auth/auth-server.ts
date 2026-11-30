import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { urls, ports } from '../ports.ts';
import { mintToken } from './tokens.ts';

// Registered OAuth clients. Each is tied to one customer account, so the
// identity the tools run as comes from the token, never from the model.
const clients = {
  'desk-assistant': {
    secret: 'demo-secret-1',
    customerId: 'CUST-1042',
    scopes: ['bookings:read', 'holds:write'],
  },
  'desk-viewer': {
    secret: 'demo-secret-2',
    customerId: 'CUST-1042',
    scopes: ['bookings:read'],
  },
} as const;

const app = new Hono();

app.get('/.well-known/oauth-authorization-server', (c) =>
  c.json({
    issuer: urls.issuer,
    // The SDK's metadata schema insists on this field. Nothing is served
    // there: we implement only the client-credentials grant.
    authorization_endpoint: `${urls.issuer}/authorize`,
    token_endpoint: `${urls.issuer}/token`,
    grant_types_supported: ['client_credentials'],
    token_endpoint_auth_methods_supported: ['client_secret_basic'],
    response_types_supported: ['code'],
  }),
);

app.post('/token', async (c) => {
  const fail = (error: string, status: 400 | 401 = 400) =>
    c.json({ error }, status);
  const basic = c.req.header('authorization')?.match(/^Basic (.+)$/i);
  const [id, secret] = Buffer.from(basic?.[1] ?? '', 'base64')
    .toString()
    .split(':');
  const client = clients[id as keyof typeof clients];
  if (!client || client.secret !== secret) {
    return fail('invalid_client', 401);
  }
  const form = await c.req.parseBody();
  if (form.grant_type !== 'client_credentials') {
    return fail('unsupported_grant_type');
  }
  // RFC 8707: the client names the server it wants the token for.
  const resource = String(form.resource ?? urls.mcp);
  if (resource !== urls.mcp) return fail('invalid_target');
  const asked = String(form.scope ?? '').split(' ').filter(Boolean);
  const granted = asked.filter((s) => client.scopes.includes(s as never));
  const scope = (granted.length ? granted : client.scopes).join(' ');
  const lifetime = 300;
  const token = mintToken({
    aud: resource,
    sub: id!,
    scope,
    customerId: client.customerId,
    exp: Math.floor(Date.now() / 1000) + lifetime,
  });
  return c.json({
    access_token: token,
    token_type: 'Bearer',
    expires_in: lifetime,
    scope,
  });
});

export function startAuthServer() {
  const hostname = '127.0.0.1';
  return serve({ fetch: app.fetch, port: ports.auth, hostname });
}
