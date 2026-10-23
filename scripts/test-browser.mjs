import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

// Own a direct Node child, avoiding a Windows shell/server process tree at teardown.
const root = fileURLToPath(new URL('../', import.meta.url));
const server = spawn(process.execPath, ['scripts/serve.mjs', '--dist'], {
  cwd: root, env: { ...process.env, PORT: '4174' }, stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true
});
let runner;
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Browser test server did not start in 15 seconds.')), 15000);
    server.once('error', error => { clearTimeout(timer); reject(error); });
    server.once('exit', code => { clearTimeout(timer); reject(new Error(`Browser test server exited early: ${code}`)); });
    server.stdout.on('data', data => {
      process.stdout.write(data);
      if (data.toString().includes('http://127.0.0.1:4174/')) { clearTimeout(timer); resolve(); }
    });
  });
  runner = spawn(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2)], {
    cwd: root, env: process.env, stdio: 'inherit', windowsHide: true
  });
  const timer = setTimeout(() => { console.error('Browser checks exceeded three minutes.'); runner.kill(); }, 180000);
  const [code] = await once(runner, 'exit'); clearTimeout(timer);
  process.exitCode = code === 0 ? 0 : 1;
} finally {
  if (runner && runner.exitCode === null) runner.kill();
  const stopped = once(server, 'exit');
  if (server.exitCode === null) { server.kill(); await stopped; }
}
