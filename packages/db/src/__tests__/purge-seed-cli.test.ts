import { describe, expect, it } from 'vitest';
import { readPurgeSeedCliConfig } from '../purge-seed-cli.js';

const validEnvironment = {
  RUNTIME_PROFILE: 'test',
  DATA_MODE: 'test',
  SYNTHETIC_ONLY: 'true',
  PHASE1_PURGE_TEST_DATABASE_URL: 'postgresql://symphony_phase1_purger:sentinel-secret@127.0.0.1:55432/symphony_phase1_test',
  PHASE1_PURGE_EXPECTED_HOST: '127.0.0.1',
  PHASE1_PURGE_EXPECTED_PORT: '55432',
  PHASE1_PURGE_ACTOR_IDENTITY: 'wp4.3-cli-contract-test',
};

describe('WP4.3 purge CLI configuration', () => {
  it('requires the explicit test-only runtime flags and dedicated target credentials', () => {
    expect(readPurgeSeedCliConfig(validEnvironment)).toEqual({
      connectionString: validEnvironment.PHASE1_PURGE_TEST_DATABASE_URL,
      expectedHost: '127.0.0.1',
      expectedPort: 55432,
      actorIdentity: 'wp4.3-cli-contract-test',
      environment: validEnvironment,
    });
  });

  it.each([
    ['runtime profile', { RUNTIME_PROFILE: 'production' }],
    ['data mode', { DATA_MODE: 'real' }],
    ['synthetic-only mode', { SYNTHETIC_ONLY: 'false' }],
    ['dedicated URL', { PHASE1_PURGE_TEST_DATABASE_URL: undefined }],
    ['expected host', { PHASE1_PURGE_EXPECTED_HOST: undefined }],
    ['expected port', { PHASE1_PURGE_EXPECTED_PORT: undefined }],
    ['wrong database', { PHASE1_PURGE_TEST_DATABASE_URL: 'postgresql://symphony_phase1_purger:sentinel-secret@127.0.0.1:55432/production' }],
    ['wrong role', { PHASE1_PURGE_TEST_DATABASE_URL: 'postgresql://symphony_app:sentinel-secret@127.0.0.1:55432/symphony_phase1_test' }],
    ['wrong host', { PHASE1_PURGE_TEST_DATABASE_URL: 'postgresql://symphony_phase1_purger:sentinel-secret@prod.example.test:55432/symphony_phase1_test' }],
    ['wrong port', { PHASE1_PURGE_TEST_DATABASE_URL: 'postgresql://symphony_phase1_purger:sentinel-secret@127.0.0.1:5432/symphony_phase1_test' }],
  ])('refuses unsafe or incomplete %s before opening a pool', (_caseName, override) => {
    expect(() => readPurgeSeedCliConfig({ ...validEnvironment, ...override })).toThrow();
  });

  it('never includes URL credentials in its configuration error', () => {
    let message = '';
    try {
      readPurgeSeedCliConfig({ ...validEnvironment, RUNTIME_PROFILE: 'production' });
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }
    expect(message).not.toContain('sentinel-secret');
    expect(message).not.toContain('postgresql://');
  });
});
