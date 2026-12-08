import { spawn as nodeSpawn } from 'node:child_process';

export function runRequiredCommand(command, args = [], { spawn = nodeSpawn, cwd = process.cwd(), env = process.env } = {}) {
  return new Promise((resolve, reject) => {
    let child;
    try {
      const shell = process.platform === 'win32' && command.toLowerCase() === 'npm';
      child = spawn(command, args, { cwd, env, stdio: 'inherit', shell });
    } catch (error) {
      reject(new Error(`Required command could not start: ${command}: ${error.message}`, { cause: error }));
      return;
    }
    if (child && typeof child.then === 'function') {
      child.then((result) => settle(result), reject);
      return;
    }
    if (child && Object.hasOwn(child, 'status')) {
      settle(child);
      return;
    }
    if (!child || typeof child.once !== 'function') {
      reject(new Error(`Required command returned no child process: ${command}`));
      return;
    }
    child.once('error', (error) => reject(new Error(`Required command could not start: ${command}: ${error.message}`, { cause: error })));
    child.once('close', (code, signal) => settle({ status: code, signal }));

    function settle(result) {
      if (result?.error) {
        reject(new Error(`Required command could not start: ${command}: ${result.error.code ?? result.error.message}`, { cause: result.error }));
      } else if (result?.signal) {
        reject(new Error(`Required command terminated by ${result.signal}: ${command}`));
      } else if (result?.status !== 0) {
        reject(new Error(`Required command exited with status ${result?.status ?? 'unknown'}: ${command}`));
      } else {
        resolve(result);
      }
    }
  });
}
