import { afterEach, describe, expect, it, vi } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer, type Server } from 'node:net';
import { once } from 'node:events';

const children: ChildProcess[] = [];
const probes: Server[] = [];
vi.setConfig({ testTimeout: 20_000, hookTimeout: 20_000 });

describe.sequential('real-data startup policy', () => {
  afterEach(async () => {
    for (const child of children.splice(0)) {
      if (child.exitCode === null && child.signalCode === null) {
        child.kill();
        await once(child, 'close');
      }
    }
    for (const server of probes.splice(0)) {
      if (server.listening) await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  });

  it('rejects an unapproved region before listener bind or database connection', async () => {
    const database = createServer((socket) => socket.destroy());
    probes.push(database);
    const databasePort = await listen(database);
    let databaseConnections = 0;
    database.on('connection', () => { databaseConnections += 1; });
    const apiPort = await freePort();

    const result = await launch({
      RUNTIME_PROFILE: 'real-data-staging', APP_ENV: 'staging', DATA_MODE: 'real',
      DATA_RESIDENCY_REGION: 'not-approved', APPROVED_RESIDENCY_REGIONS: 'ZM', RESIDENCY_POLICY_VERSION: 'test-policy-v1',
      IDENTIFIER_KEY_PROVIDER_CLASS: 'approved-managed',
      DATABASE_URL: `postgres://fixture:fixture@127.0.0.1:${databasePort}/phase1_test`,
      PORT: String(apiPort),
    });

    expect(result.code).not.toBe(0);
    expect(result.output).toContain('RESIDENCY_REGION_NOT_APPROVED');
    expect(await canConnect(apiPort)).toBe(false);
    expect(databaseConnections).toBe(0);
  });

  it('rejects a missing residency policy before listener bind or database connection', async () => {
    const database = createServer((socket) => socket.destroy());
    probes.push(database);
    const databasePort = await listen(database);
    let databaseConnections = 0;
    database.on('connection', () => { databaseConnections += 1; });
    const apiPort = await freePort();

    const result = await launch({
      RUNTIME_PROFILE: 'production', APP_ENV: 'production', DATA_MODE: 'real',
      DATABASE_URL: `postgres://fixture:fixture@127.0.0.1:${databasePort}/phase1_test`,
      PORT: String(apiPort),
    });

    expect(result.code).not.toBe(0);
    expect(result.output).toContain('RESIDENCY_POLICY_NOT_CONFIGURED');
    expect(await canConnect(apiPort)).toBe(false);
    expect(databaseConnections).toBe(0);
  });

  it('rejects a missing selected region even when the versioned policy exists', async () => {
    const apiPort = await freePort();
    const result = await launch({
      RUNTIME_PROFILE: 'production', APP_ENV: 'production', DATA_MODE: 'real',
      APPROVED_RESIDENCY_REGIONS: 'ZM', RESIDENCY_POLICY_VERSION: 'test-policy-v1',
      PORT: String(apiPort),
    });

    expect(result.code).not.toBe(0);
    expect(result.output).toContain('RESIDENCY_REGION_REQUIRED');
    expect(await canConnect(apiPort)).toBe(false);
  });

  it('rejects a test key provider when real-data mode is selected even for an approved region', async () => {
    const database = createServer((socket) => socket.destroy());
    probes.push(database);
    const databasePort = await listen(database);
    let databaseConnections = 0;
    database.on('connection', () => { databaseConnections += 1; });
    const apiPort = await freePort();

    const result = await launch({
      RUNTIME_PROFILE: 'real-data-staging', APP_ENV: 'staging', DATA_MODE: 'real',
      DATA_RESIDENCY_REGION: 'ZM', APPROVED_RESIDENCY_REGIONS: 'ZM', RESIDENCY_POLICY_VERSION: 'test-policy-v1',
      IDENTIFIER_KEY_PROVIDER_CLASS: 'test-development',
      DATABASE_URL: `postgres://fixture:fixture@127.0.0.1:${databasePort}/phase1_test`,
      PORT: String(apiPort),
    });

    expect(result.code).not.toBe(0);
    expect(result.output).toContain('KEY_PROVIDER_NOT_APPROVED');
    expect(await canConnect(apiPort)).toBe(false);
    expect(databaseConnections).toBe(0);
  });

  it('rejects a loopback development OpenBao endpoint even when marked managed', async () => {
    const database = createServer((socket) => socket.destroy());
    probes.push(database);
    const databasePort = await listen(database);
    let databaseConnections = 0;
    database.on('connection', () => { databaseConnections += 1; });
    const apiPort = await freePort();

    const result = await launch({
      RUNTIME_PROFILE: 'real-data-staging', APP_ENV: 'staging', DATA_MODE: 'real',
      DATA_RESIDENCY_REGION: 'ZM', APPROVED_RESIDENCY_REGIONS: 'ZM', RESIDENCY_POLICY_VERSION: 'test-policy-v1',
      IDENTIFIER_KEY_PROVIDER_CLASS: 'approved-managed', OPENBAO_ADDR: 'http://127.0.0.1:8200',
      OPENBAO_TOKEN: 'synthetic-test-token', OPENBAO_TRANSIT_ENCRYPTION_KEY: 'encryption',
      OPENBAO_TRANSIT_HMAC_KEY: 'hmac', OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION: '1',
      OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS: '1',
      DATABASE_URL: `postgres://fixture:fixture@127.0.0.1:${databasePort}/phase1_test`,
      PORT: String(apiPort),
    });

    expect(result.code).not.toBe(0);
    expect(result.output).toContain('KEY_PROVIDER_NOT_APPROVED');
    expect(result.output).not.toContain('synthetic-test-token');
    expect(await canConnect(apiPort)).toBe(false);
    expect(databaseConnections).toBe(0);
  });

  it('rejects a conflicting profile tuple before listener bind', async () => {
    const apiPort = await freePort();
    const result = await launch({
      RUNTIME_PROFILE: 'test', APP_ENV: 'staging', DATA_MODE: 'real',
      PORT: String(apiPort),
    });

    expect(result.code).not.toBe(0);
    expect(result.output).toContain('RUNTIME_PROFILE, APP_ENV and DATA_MODE do not match');
    expect(await canConnect(apiPort)).toBe(false);
  });

  it('rejects a real-data provider class in the test profile before listener bind', async () => {
    const apiPort = await freePort();
    const result = await launch({
      RUNTIME_PROFILE: 'test', APP_ENV: 'test', DATA_MODE: 'test',
      IDENTIFIER_KEY_PROVIDER_CLASS: 'approved-production',
      PORT: String(apiPort),
    });

    expect(result.code).not.toBe(0);
    expect(result.output).toContain('KEY_PROVIDER_PROFILE_MISMATCH');
    expect(await canConnect(apiPort)).toBe(false);
  });

  it('rejects a real-data database target in the test profile before pool creation', async () => {
    const apiPort = await freePort();
    const result = await launch({
      RUNTIME_PROFILE: 'test', APP_ENV: 'test', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true',
      IDENTIFIER_KEY_PROVIDER_CLASS: 'test-development',
      DATABASE_URL: 'postgres://fixture:fixture@example.invalid/symphony_production',
      PORT: String(apiPort),
    });

    expect(result.code).not.toBe(0);
    expect(result.output).toContain('DATABASE_PROFILE_MISMATCH');
    expect(await canConnect(apiPort)).toBe(false);
  });

  it('accepts an explicitly configured region in the residency policy before later composition checks', async () => {
    const result = await launch({
      RUNTIME_PROFILE: 'real-data-staging', APP_ENV: 'staging', DATA_MODE: 'real',
      DATA_RESIDENCY_REGION: 'ZM', APPROVED_RESIDENCY_REGIONS: 'ZM', RESIDENCY_POLICY_VERSION: 'test-policy-v1',
      IDENTIFIER_KEY_PROVIDER_CLASS: 'approved-managed',
      OPENBAO_ADDR: 'https://bao.example.invalid', OPENBAO_TOKEN: 'synthetic-acceptance-token',
      OPENBAO_TRANSIT_ENCRYPTION_KEY: 'encryption', OPENBAO_TRANSIT_HMAC_KEY: 'hmac',
      OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION: '1', OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS: '1',
      PORT: String(await freePort()),
    });

    expect(result.code).not.toBe(0);
    expect(result.output).not.toContain('RESIDENCY_REGION_NOT_APPROVED');
    expect(result.output).not.toContain('RESIDENCY_POLICY_NOT_CONFIGURED');
    expect(result.output).toContain('DATABASE_URL is required');
  });
});

async function launch(overrides: NodeJS.ProcessEnv): Promise<{ code: number | null; output: string }> {
  const child = spawn(process.execPath, ['--import', 'tsx', 'src/main.ts'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      // Startup tests only use a database when a case explicitly supplies one.
      DATABASE_URL: '',
      PUBLIC_ORIGIN: 'http://127.0.0.1', HOST: '127.0.0.1',
      AUTH_THROTTLE_HMAC_KEY: Buffer.alloc(32, 0x61).toString('base64'),
      ...overrides,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  children.push(child);
  let output = '';
  child.stdout.setEncoding('utf8').on('data', (chunk: string) => { output += chunk; });
  child.stderr.setEncoding('utf8').on('data', (chunk: string) => { output += chunk; });
  let timeout: NodeJS.Timeout | undefined;
  let code: number | null;
  try {
    [code] = await Promise.race([
      once(child, 'close') as Promise<[number | null, NodeJS.Signals | null]>,
      new Promise<[null, null]>(resolve => {
        timeout = setTimeout(() => {
          child.kill();
          child.once('close', () => resolve([null, null]));
        }, 15_000);
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
  return { code, output };
}

async function freePort(): Promise<number> {
  const server = createServer();
  const port = await listen(server);
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

async function listen(server: Server): Promise<number> {
  await new Promise<void>((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected a TCP address');
  return address.port;
}

async function canConnect(port: number): Promise<boolean> {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/health/live`, { signal: AbortSignal.timeout(300) });
    return response.ok;
  } catch {
    return false;
  }
}
