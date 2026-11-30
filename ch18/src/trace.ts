// A fetch wrapper that prints one line per HTTP request, so the
// protocol is visible. Bodies are summarised, never printed whole.
export const tracingFetch: typeof fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : `${input}`);
  const headers = new Headers(init?.headers);
  let rpc = '';
  if (typeof init?.body === 'string' && init.body.startsWith('{')) {
    const body = JSON.parse(init.body);
    rpc = body.method ?? '';
  }
  const response = await fetch(input, init);
  const extras = ['mcp-method', 'mcp-protocol-version', 'mcp-session-id']
    .filter((h) => headers.has(h))
    .map((h) => `${h}=${headers.get(h)}`)
    .join(' ');
  console.log(
    `${init?.method ?? 'GET'} ${url.pathname} -> ${response.status}`,
    rpc && `[${rpc}]`,
    extras,
  );
  return response;
};
