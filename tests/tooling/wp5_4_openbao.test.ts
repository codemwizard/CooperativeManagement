import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { configuredDomainUnitTestOpenBao, configuredTestOpenBao, resolveTestOpenBaoBinary, startTestOpenBao } from '../../tools/test-openbao.mjs';

const ciTestEnvironment: NodeJS.ProcessEnv = {
  USE_CONFIGURED_TEST_OPENBAO: '1',
  DATA_MODE: 'test',
  OPENBAO_ADDR: 'http://127.0.0.1:8200',
  OPENBAO_TOKEN: 'test-token',
  OPENBAO_TRANSIT_ENCRYPTION_KEY: 'test-encryption',
  OPENBAO_TRANSIT_HMAC_KEY: 'test-hmac',
  OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION: '1',
  OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS: '1',
};

describe('WP5.4 test OpenBao selection', () => {
  it('reuses only an explicitly selected, fully configured loopback test service', () => {
    const service = configuredTestOpenBao(ciTestEnvironment);
    expect(service?.address).toBe('http://127.0.0.1:8200');
    expect(service?.token).toBe('test-token');
    expect(service?.environment.OPENBAO_TRANSIT_HMAC_KEY).toBe('test-hmac');
  });

  it('selects the isolated loopback service for domain unit tests in CI without requiring the bao CLI toggle', () => {
    const workflowEnvironment = { ...ciTestEnvironment };
    delete workflowEnvironment.USE_CONFIGURED_TEST_OPENBAO;
    const service = configuredDomainUnitTestOpenBao({ ...workflowEnvironment, CI: 'true' });
    expect(service?.address).toBe('http://127.0.0.1:8200');
    expect(service?.environment.USE_CONFIGURED_TEST_OPENBAO).toBe('1');
  });

  it('requires valid isolated OpenBao configuration in CI instead of falling back to the bao CLI', () => {
    expect(() => configuredDomainUnitTestOpenBao({ CI: 'true', DATA_MODE: 'test' })).toThrow(/missing:.*OPENBAO_ADDR/i);
  });

  it('refuses a configured external service outside test mode or off loopback', () => {
    expect(() => configuredTestOpenBao({ ...ciTestEnvironment, DATA_MODE: 'real' })).toThrow(/test mode/i);
    expect(() => configuredTestOpenBao({ ...ciTestEnvironment, OPENBAO_ADDR: 'https://bao.example.org' })).toThrow(/loopback/i);
  });

  it('falls back to a local executable unless configured-service reuse was explicitly enabled', () => {
    expect(configuredTestOpenBao({ ...ciTestEnvironment, USE_CONFIGURED_TEST_OPENBAO: '0' })).toBeUndefined();
    expect(resolveTestOpenBaoBinary({}, 'linux')).toBe('bao');
    expect(resolveTestOpenBaoBinary({}, 'win32', () => false)).toBe('bao.exe');
    expect(resolveTestOpenBaoBinary({ OPENBAO_BIN: 'C:/tools/bao.exe' }, 'linux')).toBe('C:/tools/bao.exe');
  });

  it('reports a missing local executable as a handled startup error', async () => {
    vi.stubEnv('USE_CONFIGURED_TEST_OPENBAO', '0');
    vi.stubEnv('OPENBAO_BIN', 'missing-openbao-for-test');
    try {
      await expect(startTestOpenBao()).rejects.toThrow(/OpenBao executable was not found/i);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('enables configured OpenBao reuse in the WP5.4, WP5.5, and WP6.1 CI steps', () => {
    const workflow = readFileSync(new URL('../../.github/workflows/ci.yml', import.meta.url), 'utf8');
    const wp54 = workflow.slice(workflow.indexOf('Run WP5.4 workspace login/password flow'), workflow.indexOf('Run WP5.5 frozen'));
    const wp55 = workflow.slice(workflow.indexOf('Run WP5.5 frozen'), workflow.indexOf('Run WP6.1'));
    const wp61 = workflow.slice(workflow.indexOf('Run WP6.1'), workflow.indexOf('Run WP1.5 cross-organisation'));
    expect(wp54).toContain("USE_CONFIGURED_TEST_OPENBAO: '1'");
    expect(wp55).toContain("USE_CONFIGURED_TEST_OPENBAO: '1'");
    expect(wp61).toContain("USE_CONFIGURED_TEST_OPENBAO: '1'");
  });

  it('selects the shared test service for WP5.5 when it is the only configured CI runner', () => {
    const wp55Environment = { ...ciTestEnvironment, USE_CONFIGURED_TEST_OPENBAO: '1' };
    expect(configuredTestOpenBao(wp55Environment)?.address).toBe('http://127.0.0.1:8200');
  });
});
