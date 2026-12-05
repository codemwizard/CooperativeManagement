import { PURGE_TARGET, PurgePreflightError, validatePurgeEnvironment } from './purge-target-guard.js';

export interface PurgeSeedCliEnvironment extends Readonly<Record<string, string | undefined>> {}

export interface PurgeSeedCliConfig {
  connectionString: string;
  expectedHost: string;
  expectedPort: number;
  actorIdentity: string;
  environment: PurgeSeedCliEnvironment;
}

export class PurgeSeedCliConfigurationError extends Error {
  constructor(readonly failureCode: string) {
    super(`Purge CLI refused: ${failureCode}`);
    this.name = 'PurgeSeedCliConfigurationError';
  }
}

/** Validates the explicit target settings before the CLI opens a database connection. */
export function readPurgeSeedCliConfig(environment: PurgeSeedCliEnvironment): PurgeSeedCliConfig {
  const environmentFailures = validatePurgeEnvironment(environment);
  if (environmentFailures.length > 0) throw new PurgeSeedCliConfigurationError(environmentFailures[0]!);

  const connectionString = environment['PHASE1_PURGE_TEST_DATABASE_URL'];
  const expectedHost = environment['PHASE1_PURGE_EXPECTED_HOST'];
  const rawExpectedPort = environment['PHASE1_PURGE_EXPECTED_PORT'];
  if (!connectionString) throw new PurgeSeedCliConfigurationError('dedicated_test_database_url_required');
  if (!expectedHost || expectedHost.trim() !== expectedHost) throw new PurgeSeedCliConfigurationError('expected_host_required');
  if (!rawExpectedPort || !/^\d{1,5}$/.test(rawExpectedPort)) throw new PurgeSeedCliConfigurationError('expected_port_required');
  const expectedPort = Number(rawExpectedPort);
  if (expectedPort < 1 || expectedPort > 65535) throw new PurgeSeedCliConfigurationError('expected_port_invalid');

  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new PurgeSeedCliConfigurationError('dedicated_test_database_url_invalid');
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new PurgeSeedCliConfigurationError('postgres_connection_required');
  if (decodeURIComponent(url.pathname.replace(/^\//, '')) !== PURGE_TARGET.database) {
    throw new PurgeSeedCliConfigurationError('approved_test_database_required');
  }
  if (decodeURIComponent(url.username) !== PURGE_TARGET.role) throw new PurgeSeedCliConfigurationError('dedicated_purger_role_required');
  if (url.hostname !== expectedHost) throw new PurgeSeedCliConfigurationError('connection_host_mismatch');
  const connectionPort = url.port === '' ? 5432 : Number(url.port);
  if (connectionPort !== expectedPort) throw new PurgeSeedCliConfigurationError('connection_port_mismatch');

  const actorIdentity = environment['PHASE1_PURGE_ACTOR_IDENTITY'] ?? 'phase1-purge-seed-cli';
  if (actorIdentity.trim() !== actorIdentity || actorIdentity.length < 1 || actorIdentity.length > 120) {
    throw new PurgeSeedCliConfigurationError('actor_identity_invalid');
  }
  return Object.freeze({ connectionString, expectedHost, expectedPort, actorIdentity, environment });
}

export function formatPurgeSeedCliError(error: unknown): string {
  if (error instanceof PurgePreflightError) return `Purge refused: ${error.failures.join(', ')}`;
  if (error instanceof PurgeSeedCliConfigurationError) return error.message;
  if (error instanceof Error) {
    const safeMessage = error.message.replace(/postgres(?:ql)?:\/\/[^\s"']+/gi, '[redacted database URL]');
    return `Purge failed (${error.name}): ${safeMessage.slice(0, 500)}; target data was rolled back if a transaction had started.`;
  }
  return 'Purge failed; target data was rolled back if a transaction had started.';
}
