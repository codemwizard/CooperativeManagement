import { OpenBaoIdentifierKeyProvider } from '@symphony/domain';
import { PostgresIdentifierRepository, type IdentifierKeyRing } from '@symphony/db';
import type { Pool } from 'pg';

const requiredEnvironment = [
  'OPENBAO_ADDR', 'OPENBAO_TOKEN', 'OPENBAO_TRANSIT_ENCRYPTION_KEY',
  'OPENBAO_TRANSIT_HMAC_KEY', 'OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION',
  'OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS',
] as const;

export function createIdentifierRepositoryFromEnvironment(
  pool: Pool,
  environment: NodeJS.ProcessEnv,
  fetchImpl?: typeof fetch,
): { readonly repository: PostgresIdentifierRepository; readonly provider: OpenBaoIdentifierKeyProvider } {
  const missing = requiredEnvironment.filter((key) => !environment[key]?.trim());
  if (missing.length > 0) throw new Error(`OpenBao identifier key configuration is missing: ${missing.join(', ')}`);
  const activeVersion = Number(environment['OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION']);
  const supportedVersions = environment['OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS']!
    .split(',').map((value) => Number(value.trim()));
  const provider = new OpenBaoIdentifierKeyProvider({
    address: environment['OPENBAO_ADDR']!,
    token: environment['OPENBAO_TOKEN']!,
    encryptionKeyName: environment['OPENBAO_TRANSIT_ENCRYPTION_KEY']!,
    blindIndexKeyName: environment['OPENBAO_TRANSIT_HMAC_KEY']!,
    activeBlindIndexVersion: activeVersion,
    supportedBlindIndexVersions: supportedVersions,
    ...(fetchImpl ? { fetch: fetchImpl } : {}),
  });
  const keyRing: IdentifierKeyRing = {
    active: { version: `openbao-hmac-v${activeVersion}` },
    supported: supportedVersions.map((version) => ({ version: `openbao-hmac-v${version}` })),
  };
  return { repository: new PostgresIdentifierRepository(pool, provider, keyRing), provider };
}

export async function checkOpenBaoIdentifierKeys(provider: OpenBaoIdentifierKeyProvider): Promise<boolean> {
  try {
    const digest = await provider.hmacWithVersion(Buffer.from('phase1-readiness-check'), `openbao-hmac-v${provider.activeBlindIndexVersion}`);
    return digest.length === 32;
  } catch { return false; }
}
