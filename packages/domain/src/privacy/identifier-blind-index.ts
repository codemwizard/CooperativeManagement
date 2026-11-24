import type { KeyProvider } from './key-provider.js';

export type IndexedIdentifierType = 'nrc' | 'community_attested';

export interface BlindIndexKey {
  /** Public identifier for the HMAC key; never contains key material. */
  readonly version: string;
  /** Local/test key material. Transit-backed providers keep it outside the application. */
  readonly secret?: Buffer;
}

export interface IdentifierCryptoProvider extends Pick<KeyProvider, 'metadata' | 'encrypt' | 'decrypt' | 'hmac'> {
  hmacWithVersion?(value: Buffer, version: string): Promise<Buffer>;
  ciphertextKeyVersion?(ciphertext: Buffer): string;
}

export interface BlindIndexValue {
  readonly keyVersion: string;
  readonly value: Buffer;
}

const INDEX_DOMAIN = Buffer.from('phase1-identifier-index-v1\0', 'ascii');
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CONTROL_CHARACTER = /[\x00-\x1f\x7f]/;
const APPROVED_EDGE_WHITESPACE = /^[\x09\x0a\x0d\x20]+|[\x09\x0a\x0d\x20]+$/g;

export function trimApprovedIdentifierEdgeWhitespace(value: string): string {
  return value.replace(APPROVED_EDGE_WHITESPACE, '');
}

/**
 * Apply the frozen type-specific equality profile. The caller must run the
 * existing DataModeGuard before persistence; this function does not validate
 * identity or decide whether an identifier is valid.
 */
export function normalizeIdentifierForBlindIndex(
  type: IndexedIdentifierType,
  value: string,
): Buffer {
  const trimmed = trimApprovedIdentifierEdgeWhitespace(value);
  if (CONTROL_CHARACTER.test(trimmed)) {
    throw new TypeError('Identifier is outside the supported normalization profile');
  }
  if (trimmed.length === 0) throw new TypeError('Identifier is empty');

  const normalized = type === 'nrc'
    ? trimmed.replace(/[a-z]/g, (letter) => letter.toUpperCase())
    : trimmed;
  return Buffer.from(normalized, 'utf8');
}

/**
 * Derive a tenant and identifier-type scoped HMAC. No person identifier is
 * included so same-tenant duplicates can be reviewed. This output is an
 * equality hint only and must never be used to merge identities.
 */
export async function createIdentifierBlindIndex(
  provider: Pick<KeyProvider, 'hmac'> & Pick<Partial<IdentifierCryptoProvider>, 'hmacWithVersion'>,
  input: {
    readonly tenantId: string;
    readonly type: IndexedIdentifierType;
    readonly value: string;
    readonly key: BlindIndexKey;
  },
): Promise<BlindIndexValue> {
  if (!UUID_PATTERN.test(input.tenantId)) throw new TypeError('Tenant ID must be a UUID');
  if (input.type !== 'nrc' && input.type !== 'community_attested') {
    throw new TypeError('Identifier type is not approved for blind indexing');
  }
  if (!/^[a-z0-9][a-z0-9._-]{0,63}$/i.test(input.key.version)) {
    throw new TypeError('Blind-index key version is invalid');
  }
  if ((!input.key.secret || input.key.secret.length === 0) && !provider.hmacWithVersion) throw new TypeError('Blind-index key is unavailable');

  const tenantBytes = Buffer.from(input.tenantId.replaceAll('-', ''), 'hex');
  const typeBytes = Buffer.from(input.type, 'ascii');
  const normalized = normalizeIdentifierForBlindIndex(input.type, input.value);
  const typeLength = Buffer.alloc(2);
  typeLength.writeUInt16BE(typeBytes.length);
  const message = Buffer.concat([INDEX_DOMAIN, tenantBytes, typeLength, typeBytes, normalized]);
  const digest = provider.hmacWithVersion
    ? await provider.hmacWithVersion(message, input.key.version)
    : await provider.hmac(message, input.key.secret!);
  return { keyVersion: input.key.version, value: Buffer.from(digest) };
}
