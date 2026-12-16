import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { configuredTestOpenBao, startTestOpenBao } from './test-openbao.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vitest = path.join(root, 'node_modules', 'vitest', 'vitest.mjs');
const testEnvironment = { ...process.env, DATA_MODE: 'test', SYNTHETIC_ONLY: 'true' };
const reusable = configuredTestOpenBao({
  ...testEnvironment,
  USE_CONFIGURED_TEST_OPENBAO: process.env.USE_CONFIGURED_TEST_OPENBAO,
});
const openBao = reusable ?? await startTestOpenBao();

try {
  const code = await new Promise((resolve) => {
    const child = spawn(process.execPath, [vitest, 'run', '--reporter=verbose', ...process.argv.slice(2)], {
      cwd: path.join(root, 'packages', 'domain'),
      env: { ...testEnvironment, ...openBao.environment },
      stdio: 'inherit',
      windowsHide: true,
    });
    child.on('error', (error) => {
      console.error(`Could not start the domain unit test runner: ${error.message}`);
      resolve(1);
    });
    child.on('exit', (exitCode) => resolve(exitCode ?? 1));
  });
  process.exitCode = code;
} finally {
  await openBao.stop();
}
