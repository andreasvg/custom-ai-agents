import {
  OAuthError,
  OAuthErrorCode,
  type OAuthTokenVerifier,
} from '@modelcontextprotocol/server';
import { readToken } from './tokens.ts';

// The resource server's half of OAuth: decide whether a bearer token is
// genuine, then report who it names and what it allows.
export const verifier: OAuthTokenVerifier = {
  async verifyAccessToken(token) {
    try {
      const claims = readToken(token);
      return {
        token,
        clientId: claims.sub,
        scopes: claims.scope.split(' '),
        expiresAt: claims.exp,
        resource: new URL(claims.aud),
        extra: { customerId: claims.customerId },
      };
    } catch {
      throw new OAuthError(OAuthErrorCode.InvalidToken, 'Invalid token');
    }
  },
};
