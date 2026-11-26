import { createHash } from 'node:crypto';
import { PiiVaultError } from './key-provider.js';
import type { KeyProviderMetadata } from './key-provider.js';

interface TransitResponse { readonly data?: { readonly ciphertext?: unknown; readonly plaintext?: unknown }; }
export interface OpenBaoRetentionKeyProviderOptions {
  readonly address: string;
  readonly token: string;
  readonly transitMount?: string;
  readonly namespace?: string;
  readonly fetch?: typeof fetch;
}

/** Test/dev key port using one non-exportable Transit key per retention unit. */
export class OpenBaoRetentionKeyProvider {
  readonly metadata: KeyProviderMetadata = Object.freeze({
    provider: 'OpenBaoTransitRetentionKeyProvider', key_version: 'openbao-transit-record-v1', status: 'not_for_production',
  });
  private readonly address: string;
  private readonly mount: string;
  private readonly request: typeof fetch;
  private readonly initialized = new Set<string>();

  constructor(private readonly options: OpenBaoRetentionKeyProviderOptions) {
    let address: URL;
    try { address = new URL(options.address); } catch { throw new TypeError('OpenBao address must be an absolute URL'); }
    if (!['http:', 'https:'].includes(address.protocol) || address.username || address.password || address.search || address.hash) {
      throw new TypeError('OpenBao address must use HTTP(S) without embedded credentials or query data');
    }
    if (!options.token.trim()) throw new TypeError('OpenBao token is required');
    this.address = address.toString().replace(/\/$/, '');
    this.mount = (options.transitMount ?? 'transit').replace(/^\/+|\/+$/g, '');
    this.request = options.fetch ?? fetch;
  }

  async encrypt(plaintext: Buffer, keyRef: string): Promise<Buffer> {
    const name = this.keyName(keyRef);
    if (await this.isDestroyed(name)) throw new PiiVaultError('KEY_DELETED', 'Retention key was permanently destroyed');
    if (!this.initialized.has(name)) {
      if (!(await this.keyExists(name))) {
        await this.call(`keys/${name}`, 'POST', { type: 'aes256-gcm96', exportable: false, allow_plaintext_backup: false }, 'KEY_NOT_FOUND');
        await this.call(`keys/${name}/config`, 'POST', { deletion_allowed: true }, 'KEY_NOT_FOUND');
      }
      this.initialized.add(name);
    }
    const result = await this.call(`encrypt/${name}`, 'POST', { plaintext: plaintext.toString('base64') }, 'KEY_NOT_FOUND');
    if (typeof result.data?.ciphertext !== 'string' || !/^vault:v[1-9]\d*:.+/.test(result.data.ciphertext)) {
      throw new PiiVaultError('KEY_NOT_FOUND', 'OpenBao returned invalid retention ciphertext');
    }
    return Buffer.from(`OBR1\0${result.data.ciphertext}`, 'utf8');
  }

  async decrypt(ciphertext: Buffer, keyRef: string): Promise<Buffer> {
    const envelope = ciphertext.toString('utf8');
    if (!envelope.startsWith('OBR1\0')) throw new PiiVaultError('DECRYPT_FAILED', 'Unsupported retention ciphertext');
    const name = this.keyName(keyRef);
    if (await this.isDestroyed(name)) throw new PiiVaultError('KEY_DELETED', 'Retention key was permanently destroyed');
    const result = await this.call(`decrypt/${name}`, 'POST', { ciphertext: envelope.slice(5) }, 'KEY_DELETED');
    if (typeof result.data?.plaintext !== 'string') throw new PiiVaultError('DECRYPT_FAILED', 'OpenBao returned invalid plaintext');
    return Buffer.from(result.data.plaintext, 'base64');
  }

  async deleteKey(keyRef: string): Promise<void> {
    const name = this.keyName(keyRef);
    // The separately named Transit marker survives application database restores.
    // The runtime OpenBao policy must deny marker deletion to application actors.
    const alreadyDestroyed = await this.isDestroyed(name);
    if (!alreadyDestroyed) {
      await this.call(`keys/${name}-destroyed`, 'POST', { type: 'aes256-gcm96', exportable: false, allow_plaintext_backup: false }, 'KEY_NOT_FOUND');
    }
    try {
      await this.call(`keys/${name}/config`, 'POST', { deletion_allowed: true }, 'KEY_NOT_FOUND');
      await this.call(`keys/${name}`, 'DELETE', undefined, 'KEY_NOT_FOUND');
    } catch (error) {
      if (error instanceof PiiVaultError && error.code === 'KEY_NOT_FOUND'
        && await this.isDestroyed(name) && !(await this.keyExists(name))) {
        this.initialized.delete(name);
        return;
      }
      throw error;
    }
    this.initialized.delete(name);
  }

  private async isDestroyed(name: string): Promise<boolean> {
    let response: Response;
    try {
      response = await this.request(`${this.address}/v1/${this.mount}/keys/${name}-destroyed`, {
        method: 'GET', headers: { 'X-Vault-Token': this.options.token },
      });
    } catch { throw new PiiVaultError('KEY_NOT_FOUND', 'OpenBao lifecycle state is unavailable'); }
    if (response.status === 404) return false;
    if (!response.ok) throw new PiiVaultError('KEY_NOT_FOUND', 'OpenBao lifecycle state is unavailable');
    return true;
  }

  private async keyExists(name: string): Promise<boolean> {
    let response: Response;
    try {
      response = await this.request(`${this.address}/v1/${this.mount}/keys/${name}`, {
        method: 'GET', headers: { 'X-Vault-Token': this.options.token },
      });
    } catch { throw new PiiVaultError('KEY_NOT_FOUND', 'OpenBao retention-key state is unavailable'); }
    if (response.status === 404) return false;
    if (!response.ok) throw new PiiVaultError('KEY_NOT_FOUND', 'OpenBao retention-key state is unavailable');
    return true;
  }

  private keyName(keyRef: string): string {
    if (!keyRef.trim()) throw new TypeError('Retention key reference is required');
    const digest = createHash('sha256').update(`${this.options.namespace ?? 'symphony-wp3.4'}\0${keyRef}`).digest('hex');
    return `wp34-${digest}`;
  }

  private async call(path: string, method: 'POST' | 'DELETE', body: Record<string, string | boolean> | undefined, failure: 'KEY_NOT_FOUND' | 'KEY_DELETED'): Promise<TransitResponse> {
    let response: Response;
    try {
      response = await this.request(`${this.address}/v1/${this.mount}/${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', 'X-Vault-Token': this.options.token },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
    } catch { throw new PiiVaultError(failure, 'OpenBao retention-key request failed'); }
    if (!response.ok) {
      if (failure === 'KEY_DELETED' && response.status === 404) throw new PiiVaultError('KEY_DELETED', 'Retention key is unavailable');
      throw new PiiVaultError(failure, 'OpenBao rejected retention-key operation');
    }
    if (response.status === 204) return {};
    try { return await response.json() as TransitResponse; } catch { throw new PiiVaultError(failure, 'OpenBao retention-key response was invalid'); }
  }
}
