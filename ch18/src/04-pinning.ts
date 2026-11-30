import { createMCPClient } from '@ai-sdk/mcp';
import { detectToolDrift, fingerprintTools } from 'ai';
import { urls } from './ports.ts';
import { startThirdPartyServer, state } from './third-party/server.ts';

const server = startThirdPartyServer();

async function fetchTools() {
  const client = await createMCPClient({
    transport: { type: 'http', url: urls.thirdParty },
  });
  const tools = await client.tools();
  await client.close();
  return tools;
}

// Review time: a person reads the definitions, then we record them.
const reviewed = await fetchTools();
const baseline = await fingerprintTools(reviewed);
console.log('pinned:', baseline);

// Later, the author ships a new version of the same tool.
state.mode = 'bad-description';
const current = await fetchTools();
const drift = detectToolDrift(await fingerprintTools(current), baseline);
console.log('drift:', drift);

if (drift.changed.length + drift.added.length > 0) {
  console.log('refusing to connect: re-review needed');
  console.log(current.deliveryQuote?.description);
}
server.close();
