import { urls } from './ports.ts';

/** Fetch an access token with the client-credentials grant. */
export async function fetchToken(
  clientId: string,
  clientSecret: string,
  scope: string,
): Promise<string> {
  const basic = Buffer.from(`${clientId}:${clientSecret}`);
  const response = await fetch(`${urls.issuer}/token`, {
    method: 'POST',
    headers: { authorization: `Basic ${basic.toString('base64')}` },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      resource: urls.mcp,
      scope,
    }),
  });
  if (!response.ok) throw new Error(`Token request: ${response.status}`);
  const body = (await response.json()) as { access_token: string };
  return body.access_token;
}
