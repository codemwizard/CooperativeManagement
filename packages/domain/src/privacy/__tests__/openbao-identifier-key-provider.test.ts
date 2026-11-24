import { afterEach, describe, expect, it, vi } from 'vitest';
import { OpenBaoIdentifierKeyProvider } from '../openbao-identifier-key-provider.js';

describe('OpenBao identifier key provider', () => {
  const fetchMock = vi.fn<typeof fetch>();
  const provider = new OpenBaoIdentifierKeyProvider({
    address: 'http://127.0.0.1:18200', token: 'unit-test-token',
    encryptionKeyName: 'phase1-identifiers-encryption',
    blindIndexKeyName: 'phase1-identifiers-hmac',
    activeBlindIndexVersion: 2,
    supportedBlindIndexVersions: [1, 2],
    fetch: fetchMock,
  });

  afterEach(() => fetchMock.mockReset());

  it('uses Transit AEAD with keyRef as authenticated associated data and stores the Transit ciphertext version', async () => {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ data: { ciphertext: 'vault:v7:opaque-ciphertext' } }), { status: 200 }));
    const result = await provider.encrypt(Buffer.from('synthetic identifier'), 'identifier-123');
    expect(result.subarray(0, 4).toString()).toBe('OB01');
    expect(provider.ciphertextKeyVersion(result)).toBe('openbao-transit-v7');
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:18200/v1/transit/encrypt/phase1-identifiers-encryption',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'X-Vault-Token': 'unit-test-token' }),
        body: JSON.stringify({ plaintext: Buffer.from('synthetic identifier').toString('base64'), associated_data: Buffer.from('identifier-123').toString('base64') }),
      }),
    );
  });

  it('decrypts with the same authenticated reference and calls version-pinned Transit HMAC for blind indexes', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: { plaintext: Buffer.from('synthetic identifier').toString('base64') } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: { hmac: 'a'.repeat(64) } }), { status: 200 }));
    const ciphertext = Buffer.from(`OB01\0vault:v7:opaque-ciphertext`, 'utf8');
    expect((await provider.decrypt(ciphertext, 'identifier-123')).toString()).toBe('synthetic identifier');
    const digest = await provider.hmacWithVersion(Buffer.from('index message'), 'openbao-hmac-v2');
    expect(digest.toString('hex')).toBe('a'.repeat(64));
    expect(fetchMock).toHaveBeenLastCalledWith(
      'http://127.0.0.1:18200/v1/transit/hmac/phase1-identifiers-hmac/sha2-256',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ input: Buffer.from('index message').toString('base64'), key_version: 2 }) }),
    );
  });

  it('fails closed for unsupported HMAC versions, malformed ciphertext, and OpenBao errors', async () => {
    await expect(provider.hmacWithVersion(Buffer.from('message'), 'openbao-hmac-v99')).rejects.toThrow('key version is unavailable');
    await expect(provider.decrypt(Buffer.from('bad'), 'identifier-123')).rejects.toThrow('Unsupported encrypted field version');
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ errors: ['denied'] }), { status: 403 }));
    await expect(provider.encrypt(Buffer.from('secret'), 'identifier-123')).rejects.toMatchObject({ code: 'KEY_NOT_FOUND' });
    expect(JSON.stringify(fetchMock.mock.calls)).not.toContain('secret');
  });
});
