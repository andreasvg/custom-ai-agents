// Host ports for this chapter (the book reserves 7180-7189).
export const ports = { mcp: 7180, auth: 7181, thirdParty: 7182 };

export const urls = {
  mcp: `http://127.0.0.1:${ports.mcp}/mcp`,
  issuer: `http://127.0.0.1:${ports.auth}`,
  thirdParty: `http://127.0.0.1:${ports.thirdParty}/mcp`,
};
