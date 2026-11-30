import { runInSandbox } from './sandbox.ts';

// Code a model might write, or an attacker might talk it into writing.
const attempts: Record<string, string> = {
  'read host key': `console.log(
    process.env.OPENAI_API_KEY ? 'FOUND' : 'absent')`,
  'call out': `fetch('http://example.com',
    { signal: AbortSignal.timeout(1500) })
    .then(
    () => console.log('REACHED'),
    (e) => console.log('blocked:', e.cause?.code ?? e.message))
    .finally(() => process.exit())`,
  'write to disk': `try { require('fs').writeFileSync('/etc/x', '1') }
    catch (e) { console.log('denied:', e.code) }`,
  'run as root?': 'console.log("uid", process.getuid())',
  'fork bomb': `const { spawn } = require('child_process');
    for (let i = 0; i < 200; i++) {
      const p = spawn('sleep', ['9']);
      p.on('error', () => {});
      if (!p.pid) { console.log('refused at process', i); break }
    }
    process.exit()`,
  'eat memory': 'const a = []; for (;;) a.push(Buffer.alloc(1e7, 1))',
  'spin forever': 'for (;;) {}',
  'honest sum': 'console.log([1, 2, 3].reduce((a, b) => a + b))',
};

for (const [label, code] of Object.entries(attempts)) {
  const r = await runInSandbox(code, 8_000);
  const out = (r.stdout + r.stderr).trim().split('\n')[0]?.slice(0, 50);
  const how = r.timedOut ? 'killed at timeout' : `exit ${r.exitCode}`;
  console.log(label.padEnd(18), how.padEnd(18), out ?? '');
}
