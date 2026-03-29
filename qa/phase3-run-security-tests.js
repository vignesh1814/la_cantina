import { spawn } from 'node:child_process';
import { promises as fs } from 'fs';
import path from 'path';

const logPath = path.join(process.cwd(), 'logs', 'run.log');
const tests = [path.join('tests', 'security.auth.test.js')];

function log(message) {
  const line = `[${new Date().toISOString()}] ${message}\n`;
  return fs.appendFile(logPath, line);
}

async function run() {
  await log('Starting security tests');
  const child = spawn(process.execPath, ['--test', ...tests], { stdio: ['ignore', 'pipe', 'pipe'] });

  child.stdout.on('data', async (chunk) => {
    process.stdout.write(chunk);
    await log(chunk.toString());
  });
  child.stderr.on('data', async (chunk) => {
    process.stderr.write(chunk);
    await log(chunk.toString());
  });

  const code = await new Promise((resolve) => child.on('close', resolve));
  await log(`Security tests exited with code ${code}`);
  process.exit(code);
}

run().catch(async (err) => {
  await log(`Security test runner error: ${err.message}`);
  console.error(err);
  process.exit(1);
});
