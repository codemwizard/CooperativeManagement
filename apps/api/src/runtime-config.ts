import { z } from 'zod';
import { isIP } from 'node:net';

const runtimeProfiles = {
  test: { appEnv: 'test', dataMode: 'test' },
  demo: { appEnv: 'development', dataMode: 'test' },
  'real-data-staging': { appEnv: 'staging', dataMode: 'real' },
  production: { appEnv: 'production', dataMode: 'real' },
} as const;

const runtimeEnvironmentSchema = z.object({
  RUNTIME_PROFILE: z.enum(['test', 'demo', 'real-data-staging', 'production']),
  APP_ENV: z.enum(['test', 'development', 'staging', 'production']),
  DATA_MODE: z.enum(['test', 'real']),
  PUBLIC_ORIGIN: z.string().url().refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.origin === value && parsed.username === '' && parsed.password === '';
    } catch {
      return false;
    }
  }).optional(),
  PORT: z.string().regex(/^\d+$/).optional(),
  HOST: z.string().min(1).optional(),
  DATA_RESIDENCY_REGION: z.string().optional(),
  APPROVED_RESIDENCY_REGIONS: z.string().optional(),
  RESIDENCY_POLICY_VERSION: z.string().optional(),
  IDENTIFIER_KEY_PROVIDER_CLASS: z.enum([
    'test-development', 'development', 'approved-managed', 'approved-production',
  ]).optional(),
}).passthrough();

export interface ApiRuntimeConfig {
  readonly runtimeProfile: keyof typeof runtimeProfiles;
  readonly appEnv: string;
  readonly dataMode: string;
  readonly publicOrigin?: string;
  readonly host: string;
  readonly port: number;
}

export class RuntimeConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RuntimeConfigurationError';
  }
}

export class StartupPolicyError extends Error {
  constructor(readonly code: 'RESIDENCY_POLICY_NOT_CONFIGURED' | 'RESIDENCY_REGION_REQUIRED' | 'RESIDENCY_REGION_NOT_APPROVED' | 'KEY_PROVIDER_NOT_APPROVED' | 'KEY_PROVIDER_PROFILE_MISMATCH' | 'KEY_PROVIDER_CLASS_REQUIRED' | 'DATABASE_PROFILE_MISMATCH') {
    super(code);
    this.name = 'StartupPolicyError';
  }
}

/** Validates the profile tuple before the API opens a listener or database connection. */
export function loadApiRuntimeConfig(environment: NodeJS.ProcessEnv): ApiRuntimeConfig {
  const parsed = runtimeEnvironmentSchema.safeParse(environment);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((issue) => issue.path[0]).filter((part): part is string => typeof part === 'string'))];
    throw new RuntimeConfigurationError(`Invalid API runtime configuration: ${fields.join(', ') || 'environment'}`);
  }

  const selected = runtimeProfiles[parsed.data.RUNTIME_PROFILE];
  if (parsed.data.APP_ENV !== selected.appEnv || parsed.data.DATA_MODE !== selected.dataMode) {
    throw new RuntimeConfigurationError('RUNTIME_PROFILE, APP_ENV and DATA_MODE do not match an approved profile');
  }

  const port = parsed.data.PORT === undefined ? 3000 : Number(parsed.data.PORT);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new RuntimeConfigurationError('PORT must be an integer from 1 to 65535');
  }

  return {
    runtimeProfile: parsed.data.RUNTIME_PROFILE,
    appEnv: parsed.data.APP_ENV,
    dataMode: parsed.data.DATA_MODE,
    ...(parsed.data.PUBLIC_ORIGIN ? { publicOrigin: parsed.data.PUBLIC_ORIGIN } : {}),
    host: parsed.data.HOST ?? '127.0.0.1',
    port,
  };
}

/** Enforces deployment policy before any listener, pool, or mutating adapter is created. */
export function validateApiStartupPolicy(config: ApiRuntimeConfig, environment: NodeJS.ProcessEnv): void {
  const providerClass = environment['IDENTIFIER_KEY_PROVIDER_CLASS'];
  const realProfile = config.runtimeProfile === 'real-data-staging' || config.runtimeProfile === 'production';

  if (realProfile) {
    const policyVersion = environment['RESIDENCY_POLICY_VERSION']?.trim();
    const approvedRaw = environment['APPROVED_RESIDENCY_REGIONS'];
    if (!policyVersion || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(policyVersion) || !approvedRaw?.trim()) {
      throw new StartupPolicyError('RESIDENCY_POLICY_NOT_CONFIGURED');
    }
    const approvedRegions = approvedRaw.split(',').map((region) => region.trim());
    if (approvedRegions.some((region) => !/^[A-Z0-9][A-Z0-9-]{0,31}$/.test(region))
      || new Set(approvedRegions).size !== approvedRegions.length) {
      throw new StartupPolicyError('RESIDENCY_POLICY_NOT_CONFIGURED');
    }
    const region = environment['DATA_RESIDENCY_REGION']?.trim();
    if (!region) throw new StartupPolicyError('RESIDENCY_REGION_REQUIRED');
    if (!/^[A-Z0-9][A-Z0-9-]{0,31}$/.test(region) || !approvedRegions.includes(region)) {
      throw new StartupPolicyError('RESIDENCY_REGION_NOT_APPROVED');
    }

    const expectedClass = config.runtimeProfile === 'production' ? 'approved-production' : 'approved-managed';
    if (providerClass !== expectedClass || !isApprovedOpenBaoEndpoint(environment['OPENBAO_ADDR'])) {
      throw new StartupPolicyError('KEY_PROVIDER_NOT_APPROVED');
    }
    const requiredOpenBao = [
      'OPENBAO_TOKEN', 'OPENBAO_TRANSIT_ENCRYPTION_KEY', 'OPENBAO_TRANSIT_HMAC_KEY',
      'OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION', 'OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS',
    ];
    if (requiredOpenBao.some((key) => !environment[key]?.trim())) {
      throw new StartupPolicyError('KEY_PROVIDER_NOT_APPROVED');
    }
    return;
  }

  const databaseUrl = environment['DATABASE_URL'];
  if (databaseUrl) {
    let parsedDatabaseUrl: URL;
    try {
      parsedDatabaseUrl = new URL(databaseUrl);
    } catch {
      throw new StartupPolicyError('DATABASE_PROFILE_MISMATCH');
    }
    if (!['postgres:', 'postgresql:'].includes(parsedDatabaseUrl.protocol)) {
      throw new StartupPolicyError('DATABASE_PROFILE_MISMATCH');
    }
    const databaseName = decodeURIComponent(parsedDatabaseUrl.pathname.replace(/^\//, ''));
    const localTestDatabase = config.runtimeProfile === 'test'
      && isLoopbackHost(parsedDatabaseUrl.hostname)
      && databaseName.endsWith('_test')
      && environment['SYNTHETIC_ONLY'] === 'true';
    const disposableDemoDatabase = config.runtimeProfile === 'demo'
      && databaseName.endsWith('_demo')
      && environment['SYNTHETIC_ONLY'] === 'true';
    if (!localTestDatabase && !disposableDemoDatabase) {
      throw new StartupPolicyError('DATABASE_PROFILE_MISMATCH');
    }
  }

  const expectedClass = config.runtimeProfile === 'test' ? 'test-development' : 'development';
  if (providerClass && providerClass !== expectedClass) {
    throw new StartupPolicyError('KEY_PROVIDER_PROFILE_MISMATCH');
  }
  if (environment['DATABASE_URL'] && !providerClass) {
    throw new StartupPolicyError('KEY_PROVIDER_CLASS_REQUIRED');
  }
}

function isApprovedOpenBaoEndpoint(value: string | undefined): boolean {
  if (!value) return false;
  try {
    const address = new URL(value);
    if (address.protocol !== 'https:' || address.username || address.password || address.search || address.hash) return false;
    const host = address.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (host === 'localhost' || host.endsWith('.localhost') || isLoopbackHost(host)) return false;
    return true;
  } catch {
    return false;
  }
}

function isLoopbackHost(value: string): boolean {
  const host = value.toLowerCase().replace(/^\[|\]$/g, '');
  return host === 'localhost' || host.endsWith('.localhost') || host === '::1' || host === '::'
    || host.startsWith('::ffff:127.') || isIP(host) === 4 && host.startsWith('127.');
}
