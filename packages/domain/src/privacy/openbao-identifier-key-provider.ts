import { PiiVaultError } from './key-provider.js';
import type { KeyProviderMetadata } from './key-provider.js';
import type { IdentifierCryptoProvider } from './identifier-blind-index.js';

export interface OpenBaoIdentifierKeyProviderOptions {
  readonly address: string;
  readonly token: string;
  readonly encryptionKeyName: string;
  readonly blindIndexKeyName: string;
  readonly activeBlindIndexVersion: number;
  readonly supportedBlindIndexVersions: readonly number[];
  readonly transitMount?: string;
  readonly fetch?: typeof fetch;
}

interface OpenBaoResponse {
  readonly data?: {
    readonly ciphertext?: unknown;
    readonly plaintext?: unknown;
    readonly hmac?: unknown;
  };
  readonly errors?: readonly string[];
}

/** Identifier crypto adapter backed by OpenBao Transit; it does not expose or load key material. */
export class OpenBaoIdentifierKeyProvider implements IdentifierCryptoProvider {
  readonly metadata: KeyProviderMetadata = Object.freeze({
    provider: 'OpenBaoTransitKeyProvider',
    key_version: 'openbao-transit',
    status: 'approved_non_test',
  });

  private readonly address: string;
  private readonly mount: string;
  private readonly request: typeof fetch;
  private readonly supportedVersions: ReadonlySet<number>;

  get activeBlindIndexVersion(): number { return this.options.activeBlindIndexVersion; }

  constructor(private readonly options: OpenBaoIdentifierKeyProviderOptions) {
    let parsed: URL;
    try { parsed = new URL(options.address); } catch { throw new TypeError('OpenBao address must be an absolute URL'); }
    if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.search || parsed.hash) {
      throw new TypeError('OpenBao address must use HTTP(S) without embedded credentials or query data');
    }
    if (!options.token.trim()) throw new TypeError('OpenBao token is required');
    for (const keyName of [options.encryptionKeyName, options.blindIndexKeyName]) {
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(keyName)) throw new TypeError('OpenBao Transit key name is invalid');
    }
    if (options.encryptionKeyName === options.blindIndexKeyName) throw new TypeError('OpenBao encryption and HMAC keys must be separate');
    if (!Number.isSafeInteger(options.activeBlindIndexVersion) || options.activeBlindIndexVersion < 1) throw new TypeError('Active OpenBao HMAC version is invalid');
    const versions = new Set(options.supportedBlindIndexVersions);
    if (versions.size !== options.supportedBlindIndexVersions.length || versions.size < 1 || versions.size > 2
      || [...versions].some((version) => !Number.isSafeInteger(version) || version < 1)
      || !versions.has(options.activeBlindIndexVersion)) {
      throw new TypeError('Supported OpenBao HMAC versions are invalid');
    }
    this.address = parsed.toString().replace(/\/$/, '');
    this.mount = (options.transitMount ?? 'transit').replace(/^\/+|\/+$/g, '');
    if (!/^[A-Za-z0-9][A-Za-z0-9/_-]{0,127}$/.test(this.mount)) throw new TypeError('OpenBao Transit mount is invalid');
    this.request = options.fetch ?? fetch;
    this.supportedVersions = versions;
  }

  async encrypt(plaintext: Buffer, keyRef: string): Promise<Buffer> {
    if (!keyRef) throw new TypeError('Identifier key reference is required');
    const response = await this.post(`encrypt/${encodeURIComponent(this.options.encryptionKeyName)}`, {
      plaintext: plaintext.toString('base64'),
      associated_data: Buffer.from(keyRef, 'utf8').toString('base64'),
    }, 'KEY_NOT_FOUND');
    if (typeof response.data?.ciphertext !== 'string' || !/^vault:v[1-9]\d*:.+/.test(response.data.ciphertext)) {
      throw new PiiVaultError('KEY_NOT_FOUND', 'OpenBao returned an invalid Transit ciphertext');
    }
    return Buffer.concat([Buffer.from('OB01\0', 'ascii'), Buffer.from(response.data.ciphertext, 'utf8')]);
  }

  async decrypt(ciphertext: Buffer, keyRef: string): Promise<Buffer> {
    const envelope = ciphertext.toString('utf8');
    if (!envelope.startsWith('OB01\0')) throw new PiiVaultError('DECRYPT_FAILED', 'Unsupported encrypted field version');
    const transitCiphertext = envelope.slice(5);
    if (!/^vault:v[1-9]\d*:.+/.test(transitCiphertext)) throw new PiiVaultError('DECRYPT_FAILED', 'Malformed OpenBao ciphertext');
    const response = await this.post(`decrypt/${encodeURIComponent(this.options.encryptionKeyName)}`, {
      ciphertext: transitCiphertext,
      associated_data: Buffer.from(keyRef, 'utf8').toString('base64'),
    }, 'DECRYPT_FAILED');
    if (typeof response.data?.plaintext !== 'string') throw new PiiVaultError('DECRYPT_FAILED', 'OpenBao returned invalid plaintext data');
    try { return Buffer.from(response.data.plaintext, 'base64'); } catch { throw new PiiVaultError('DECRYPT_FAILED', 'OpenBao plaintext encoding is invalid'); }
  }

  async hmac(_value: Buffer, _pepper: Buffer): Promise<Buffer> {
    return this.hmacWithVersion(_value, `openbao-hmac-v${this.options.activeBlindIndexVersion}`);
  }

  async hmacWithVersion(value: Buffer, version: string): Promise<Buffer> {
    const match = /^openbao-hmac-v([1-9]\d*)$/.exec(version);
    const keyVersion = Number(match?.[1]);
    if (!match || !this.supportedVersions.has(keyVersion)) throw new PiiVaultError('KEY_NOT_FOUND', 'OpenBao HMAC key version is unavailable');
    const response = await this.post(`hmac/${encodeURIComponent(this.options.blindIndexKeyName)}/sha2-256`, {
      input: value.toString('base64'), key_version: keyVersion,
    }, 'KEY_NOT_FOUND');
    if (typeof response.data?.hmac !== 'string') throw new PiiVaultError('KEY_NOT_FOUND', 'OpenBao returned an invalid HMAC');
    let digestText = response.data.hmac;
    if (/^vault:v[1-9]\d*:/.test(digestText)) digestText = digestText.slice(digestText.indexOf(':', 6) + 1);
    const digest = /^[a-f0-9]{64}$/i.test(digestText) ? Buffer.from(digestText, 'hex') : Buffer.from(digestText, 'base64');
    if (digest.length !== 32) throw new PiiVaultError('KEY_NOT_FOUND', 'OpenBao returned an invalid HMAC length');
    return digest;
  }

  ciphertextKeyVersion(ciphertext: Buffer): string {
    const envelope = ciphertext.toString('utf8');
    if (!envelope.startsWith('OB01\0')) throw new PiiVaultError('DECRYPT_FAILED', 'Unsupported encrypted field version');
    const version = /^vault:v([1-9]\d*):/.exec(envelope.slice(5))?.[1];
    if (!version) throw new PiiVaultError('DECRYPT_FAILED', 'OpenBao ciphertext has no key version');
    return `openbao-transit-v${version}`;
  }

  private async post(path: string, body: Record<string, string | number>, failureCode: 'KEY_NOT_FOUND' | 'DECRYPT_FAILED'): Promise<OpenBaoResponse> {
    let response: Response;
    try {
      response = await this.request(`${this.address}/v1/${this.mount}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Vault-Token': this.options.token },
        body: JSON.stringify(body),
        cache: 'no-store',
      });
    } catch {
      throw new PiiVaultError(failureCode, 'OpenBao request failed');
    }
    if (!response.ok) throw new PiiVaultError(failureCode, 'OpenBao rejected the cryptographic request');
    try { return await response.json() as OpenBaoResponse; } catch { throw new PiiVaultError(failureCode, 'OpenBao response was invalid'); }
  }
}
