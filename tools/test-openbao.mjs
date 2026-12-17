import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';

const keyNames = {
  encryption: 'phase1-identifiers-encryption',
  hmac: 'phase1-identifiers-hmac',
};

/** Reuse only the disposable loopback OpenBao service explicitly provisioned by Phase 1 CI. */
export function configuredTestOpenBao(environment = process.env) {
  if (environment.USE_CONFIGURED_TEST_OPENBAO !== '1') return undefined;
  if (environment.DATA_MODE !== 'test') throw new Error('Configured CI OpenBao reuse is permitted only in test mode.');

  const required = [
    'OPENBAO_ADDR', 'OPENBAO_TOKEN', 'OPENBAO_TRANSIT_ENCRYPTION_KEY', 'OPENBAO_TRANSIT_HMAC_KEY',
    'OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION', 'OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS',
  ];
  const missing = required.filter((name) => !environment[name]);
  if (missing.length) throw new Error(`Configured CI OpenBao service is missing: ${missing.join(', ')}`);

  let address;
  try { address = new URL(environment.OPENBAO_ADDR); } catch { throw new Error('Configured CI OpenBao address must be a loopback URL.'); }
  if (address.protocol !== 'http:' || !['127.0.0.1', 'localhost', '[::1]'].includes(address.hostname)
    || address.username || address.password || address.search || address.hash) {
    throw new Error('Configured CI OpenBao address must be a credential-free HTTP loopback URL.');
  }

  const configured = Object.fromEntries(required.map((name) => [name, environment[name]]));
  return {
    address: environment.OPENBAO_ADDR,
    token: environment.OPENBAO_TOKEN,
    environment: { ...configured, IDENTIFIER_KEY_PROVIDER_CLASS: 'test-development', USE_CONFIGURED_TEST_OPENBAO: '1' },
    async stop() {},
  };
}

/**
 * The domain unit-test suite requires OpenBao. GitHub Actions provides a
 * disposable loopback service for it, so select that service directly in CI
 * instead of depending on the `bao` CLI being installed on the runner.
 */
export function configuredDomainUnitTestOpenBao(environment = process.env) {
  if (environment.CI !== 'true' && environment.USE_CONFIGURED_TEST_OPENBAO !== '1') return undefined;
  return configuredTestOpenBao({ ...environment, USE_CONFIGURED_TEST_OPENBAO: '1' });
}

/** Select a platform-appropriate OpenBao executable, honoring an explicit override. */
export function resolveTestOpenBaoBinary(environment = process.env, platform = process.platform, fileExists = existsSync) {
  if (environment.OPENBAO_BIN) return environment.OPENBAO_BIN;
  const windowsInstall = 'C:\\OpenBao\\2.7.3\\bao.exe';
  if (platform === 'win32' && fileExists(windowsInstall)) return windowsInstall;
  return platform === 'win32' ? 'bao.exe' : 'bao';
}

export async function startTestOpenBao() {
  const configured = configuredTestOpenBao();
  if (configured) return configured;

  const binary = resolveTestOpenBaoBinary();
  const port = await reservePort();
  const address = `http://127.0.0.1:${port}`;
  const token = `phase1-test-${randomUUID()}-${randomUUID()}`;
  const child = spawn(binary, ['server', '-dev', '-dev-no-store-token', `-dev-listen-address=127.0.0.1:${port}`], {
    cwd: process.cwd(),
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, BAO_ADDR: address, BAO_DEV_ROOT_TOKEN_ID: token },
  });
  let startupOutput = '';
  child.stdout?.setEncoding('utf8').on('data', (chunk) => { startupOutput = (startupOutput + chunk).slice(-4000); });
  child.stderr?.setEncoding('utf8').on('data', (chunk) => { startupOutput = (startupOutput + chunk).slice(-4000); });

  try {
    const spawnError = new Promise((_, reject) => child.once('error', reject));
    await Promise.race([waitForOpenBao(address, child, token, () => startupOutput), spawnError]);
    const state = { address, token };
    await baoPost(state, '/v1/sys/mounts/transit', { type: 'transit' });
    await baoPost(state, `/v1/transit/keys/${keyNames.encryption}`, { type: 'aes256-gcm96' });
    await baoPost(state, `/v1/transit/keys/${keyNames.hmac}`, { type: 'hmac', key_size: 32 });
  } catch (error) {
    if (child.exitCode === null) child.kill();
    if (error?.code === 'ENOENT') {
      throw new Error(`OpenBao executable was not found (${binary}); set OPENBAO_BIN or configure the isolated CI test service.`, { cause: error });
    }
    throw error;
  }

  let stopped = false;
  return {
    address,
    token,
    environment: {
      OPENBAO_ADDR: address,
      IDENTIFIER_KEY_PROVIDER_CLASS: 'test-development',
      USE_CONFIGURED_TEST_OPENBAO: '1',
      OPENBAO_TOKEN: token,
      OPENBAO_TRANSIT_ENCRYPTION_KEY: keyNames.encryption,
      OPENBAO_TRANSIT_HMAC_KEY: keyNames.hmac,
      OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION: '1',
      OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS: '1',
    },
    async stop() {
      if (stopped) return;
      stopped = true;
      if (child.exitCode !== null) return;
      child.kill();
      await new Promise((resolve) => {
        const timeout = setTimeout(resolve, 3000);
        child.once('close', () => { clearTimeout(timeout); resolve(); });
      });
    },
  };
}

async function waitForOpenBao(address, child, token, getOutput) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`Temporary OpenBao exited during startup (${child.exitCode}).`);
    try {
      const response = await fetch(`${address}/v1/sys/health`);
      if (response.status < 500) return;
    } catch { /* OpenBao is starting */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Temporary OpenBao did not become healthy: ${getOutput().replaceAll(token, '[REDACTED]')}`);
}

async function baoPost(state, path, body) {
  const response = await fetch(`${state.address}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'X-Vault-Token': state.token },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const details = (await response.text()).replaceAll(state.token, '[REDACTED]');
    throw new Error(`Temporary OpenBao setup failed at ${path} (HTTP ${response.status}): ${details}`);
  }
}

async function reservePort() {
  const server = createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Could not reserve a local OpenBao port.');
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return address.port;
}
