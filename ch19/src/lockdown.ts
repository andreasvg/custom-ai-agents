// Everything the container is denied, stated as flags.
export const lockedDown = [
  '--network', 'none', // no way out
  '--read-only', // root filesystem is immutable
  '--tmpfs', '/tmp:rw,noexec,nosuid,size=8m', // small scratch space
  '--cap-drop', 'ALL', // no Linux capabilities
  '--security-opt', 'no-new-privileges',
  '--user', '65534:65534', // nobody, never root
  '--pids-limit', '32', // no fork bombs
  '--memory', '128m', '--memory-swap', '128m',
  '--cpus', '0.5',
];
