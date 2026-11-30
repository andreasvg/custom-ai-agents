import { spawn } from 'node:child_process';
import { lockedDown } from './lockdown.ts';

export type SandboxResult = {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
};

/** Run untrusted JavaScript in a throwaway container. */
export function runInSandbox(
  code: string,
  timeoutMs = 5_000,
): Promise<SandboxResult> {
  const name = `sbx-${process.pid}-${Date.now()}`;
  const child = spawn(
    'docker',
    ['run', '--rm', '-i', '--name', name, ...lockedDown,
      'node:24-alpine', 'node', '-'],
    { env: { PATH: process.env.PATH ?? '' } }, // host secrets stay behind
  );
  let stdout = '';
  let stderr = '';
  let timedOut = false;
  child.stdout.on('data', (d) => (stdout += d));
  child.stderr.on('data', (d) => (stderr += d));
  child.stdin.end(code);
  const timer = setTimeout(() => {
    timedOut = true;
    spawn('docker', ['kill', name]); // killing the CLI would not stop it
  }, timeoutMs);
  return new Promise((resolve) => {
    child.on('close', (exitCode) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exitCode, timedOut });
    });
  });
}
