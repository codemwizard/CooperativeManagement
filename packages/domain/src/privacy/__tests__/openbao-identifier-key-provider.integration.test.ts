import { describe, expect, it } from 'vitest';
import { OpenBaoIdentifierKeyProvider } from '../openbao-identifier-key-provider.js';

const address = process.env.OPENBAO_ADDR;
const token = process.env.OPENBAO_TOKEN;
const encryptionKeyName = process.env.OPENBAO_TRANSIT_ENCRYPTION_KEY;
const blindIndexKeyName = process.env.OPENBAO_TRANSIT_HMAC_KEY;
const activeVersion = Number(process.env.OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION ?? '1');
const supportedVersions = (process.env.OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS ?? String(activeVersion)).split(',').map(Number);

describe.skipIf(!address || !token || !encryptionKeyName || !blindIndexKeyName)('OpenBao Transit integration', () => {
  it('encrypts/decrypts identifier data and computes separately keyed, pinned-version blind indexes', async () => {
    const provider = new OpenBaoIdentifierKeyProvider({
      address: address!, token: token!, encryptionKeyName: encryptionKeyName!, blindIndexKeyName: blindIndexKeyName!,
      activeBlindIndexVersion: activeVersion, supportedBlindIndexVersions: supportedVersions,
    });
    const keyRef = 'wp3.2-integration-identifier-key-ref';
    const plaintext = Buffer.from('TS0001/01/1');
    const ciphertext = await provider.encrypt(plaintext, keyRef);
    expect(provider.ciphertextKeyVersion(ciphertext)).toMatch(/^openbao-transit-v\d+$/);
    expect(await provider.decrypt(ciphertext, keyRef)).toEqual(plaintext);
    await expect(provider.decrypt(ciphertext, `${keyRef}-wrong`)).rejects.toThrow();

    const message = Buffer.from('phase1-identifier-index-v1\0synthetic-integration-vector');
    const active = await provider.hmacWithVersion(message, `openbao-hmac-v${activeVersion}`);
    expect(active).toHaveLength(32);
    if (supportedVersions.length > 1) {
      const prior = await provider.hmacWithVersion(message, `openbao-hmac-v${supportedVersions[0]}`);
      expect(prior).not.toEqual(active);
    }
  });
});
