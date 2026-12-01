import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';

const api = spawn('node', ['server/index.js'], {
  stdio: 'inherit',
  shell: isWindows,
});

const vite = spawn('npx', ['vite', '--host'], {
  stdio: 'inherit',
  shell: isWindows,
});

function shutdown() {
  api.kill();
  vite.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

api.on('exit', (code) => {
  if (code && code !== 0) {
    vite.kill();
    process.exit(code);
  }
});

vite.on('exit', (code) => {
  api.kill();
  process.exit(code || 0);
});
