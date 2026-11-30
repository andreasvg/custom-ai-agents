import { createHmac, timingSafeEqual } from 'node:crypto';
import { urls } from '../ports.ts';

// Demo only: a real authorisation server signs with a private key and
// publishes the public key; the resource server never holds a secret.
const signingKey = 'demo-only-signing-key-do-not-reuse';

export type Claims = {
  iss: string;
  aud: string; // the resource server this token is for
  sub: string; // the OAuth client
  scope: string; // space-separated
  customerId: string;
  iat: number;
  exp: number;
};

const b64 = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString('base64url');
const sign = (body: string) =>
  createHmac('sha256', signingKey).update(body).digest('base64url');

export function mintToken(claims: Omit<Claims, 'iss' | 'iat'>) {
  const iat = Math.floor(Date.now() / 1000);
  const full: Claims = { iss: urls.issuer, iat, ...claims };
  const body = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(full)}`;
  return `${body}.${sign(body)}`;
}

/** Returns the claims, or throws if the token should not be trusted. */
export function readToken(token: string): Claims {
  const [head, payload, signature] = token.split('.');
  if (!head || !payload || !signature) throw new Error('malformed');
  const expected = Buffer.from(sign(`${head}.${payload}`));
  const given = Buffer.from(signature);
  if (given.length !== expected.length) throw new Error('bad signature');
  if (!timingSafeEqual(given, expected)) throw new Error('bad signature');
  const claims = JSON.parse(
    Buffer.from(payload, 'base64url').toString(),
  ) as Claims;
  if (claims.iss !== urls.issuer) throw new Error('wrong issuer');
  return claims;
}
