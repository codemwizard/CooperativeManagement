import { describe, expect, it } from 'vitest';
import { LocalDevKeyProvider } from '../key-provider.js';

describe('REM-WP3.4 LocalDevKeyProvider lifecycle boundary', () => {
  it('labels itself non-production and loses deletion state when a new process recreates the provider', async () => {
    const options = {
      rootKeyHex: '7a'.repeat(32),
      pepper: Buffer.from('wp3.4 synthetic separate pepper'),
    };
    const firstProcess = new LocalDevKeyProvider(options);
    const personalField = Buffer.from('SYNTHETIC-MEMBER-CANARY');
    const ciphertext = await firstProcess.encrypt(personalField, 'synthetic-person-key-ref');

    expect(firstProcess.metadata.status).toBe('not_for_production');
    firstProcess.deleteKey('synthetic-person-key-ref');
    await expect(firstProcess.decrypt(ciphertext, 'synthetic-person-key-ref'))
      .rejects.toMatchObject({ code: 'KEY_DELETED' });

    const restartedProcess = new LocalDevKeyProvider(options);
    await expect(restartedProcess.decrypt(ciphertext, 'synthetic-person-key-ref'))
      .resolves.toEqual(personalField);
  });

  it('deleting one synthetic key reference leaves an unrelated key usable in the same process', async () => {
    const provider = new LocalDevKeyProvider({
      rootKeyHex: '8b'.repeat(32),
      pepper: Buffer.from('wp3.4 unrelated synthetic pepper'),
    });
    const retainedField = Buffer.from('SYNTHETIC-OTHER-PERSON-CANARY');
    const erasedField = Buffer.from('SYNTHETIC-ERASED-PERSON-CANARY');
    const retainedCiphertext = await provider.encrypt(retainedField, 'synthetic-retained-key');
    const erasedCiphertext = await provider.encrypt(erasedField, 'synthetic-erased-key');

    provider.deleteKey('synthetic-erased-key');

    await expect(provider.decrypt(erasedCiphertext, 'synthetic-erased-key'))
      .rejects.toMatchObject({ code: 'KEY_DELETED' });
    await expect(provider.decrypt(retainedCiphertext, 'synthetic-retained-key'))
      .resolves.toEqual(retainedField);
  });
});
