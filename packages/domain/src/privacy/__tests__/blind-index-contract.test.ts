import { describe, expect, it } from 'vitest';
import { createIdentifierBlindIndex, normalizeIdentifierForBlindIndex, trimApprovedIdentifierEdgeWhitespace } from '../identifier-blind-index.js';
import { LocalDevKeyProvider } from '../key-provider.js';

const tenantA = '10f0e859-72b2-4d63-9371-9a35096ce862';
const tenantB = '20f0e859-72b2-4d63-9371-9a35096ce862';
const provider = new LocalDevKeyProvider({
  rootKeyHex: 'ab'.repeat(32),
  pepper: Buffer.from('separate-blind-index-test-pepper-v1'),
});
const indexKey = { version: 'test-hmac-v1', secret: Buffer.from('separate-blind-index-test-pepper-v1') };

describe('identifier blind-index contract', () => {
  it('normalizes NRC by ASCII edge trimming and ASCII case only', () => {
    expect(normalizeIdentifierForBlindIndex('nrc', ' \t tsab12/05/2\r\n ').toString())
      .toBe('TSAB12/05/2');
  });

  it('keeps community-attested matching byte-exact apart from edge whitespace', () => {
    expect(normalizeIdentifierForBlindIndex('community_attested', ' Token-AbC ').toString()).toBe('Token-AbC');
    expect(normalizeIdentifierForBlindIndex('community_attested', ' \tToken-AbC\r\n').toString()).toBe('Token-AbC');
    expect(() => normalizeIdentifierForBlindIndex('community_attested', '\u000bToken-AbC\u000c')).toThrow('normalization profile');
    expect(normalizeIdentifierForBlindIndex('community_attested', ' token-abc ').toString()).toBe('token-abc');
    expect(normalizeIdentifierForBlindIndex('community_attested', 'é')).not.toEqual(
      normalizeIdentifierForBlindIndex('community_attested', 'e\u0301'),
    );
  });

  it('rejects empty and control-character values without including them in errors', () => {
    expect(() => normalizeIdentifierForBlindIndex('nrc', '  ')).toThrow('Identifier is empty');
    expect(() => normalizeIdentifierForBlindIndex('nrc', 'TS\n0001/01/1')).toThrow('normalization profile');
    expect(() => normalizeIdentifierForBlindIndex('nrc', '\u000bTS0001/01/1')).toThrow('normalization profile');
    expect(() => normalizeIdentifierForBlindIndex('nrc', 'TS0001/01/1\u000c')).toThrow('normalization profile');
  });

  it('uses only approved ASCII edge trimming for encrypted presentation values', () => {
    expect(trimApprovedIdentifierEdgeWhitespace('\u00a0TS0001/01/1\u00a0')).toBe('\u00a0TS0001/01/1\u00a0');
    expect(trimApprovedIdentifierEdgeWhitespace(' \tTS0001/01/1\r\n')).toBe('TS0001/01/1');
  });

  it('creates deterministic HMACs scoped by tenant and identifier type', async () => {
    const messages: Buffer[] = [];
    const recordingProvider = {
      hmac: async (value: Buffer, pepper: Buffer) => {
        messages.push(Buffer.from(value));
        return provider.hmac(value, pepper);
      },
    };
    const first = await createIdentifierBlindIndex(provider, {
      tenantId: tenantA, type: 'nrc', value: 'ts0001/01/1', key: indexKey,
    });
    const same = await createIdentifierBlindIndex(provider, {
      tenantId: tenantA, type: 'nrc', value: 'TS0001/01/1', key: indexKey,
    });
    const otherTenant = await createIdentifierBlindIndex(provider, {
      tenantId: tenantB, type: 'nrc', value: 'TS0001/01/1', key: indexKey,
    });
    const otherType = await createIdentifierBlindIndex(provider, {
      tenantId: tenantA, type: 'community_attested', value: 'TS0001/01/1', key: indexKey,
    });

    expect(first.keyVersion).toBe('test-hmac-v1');
    expect(first.value).toEqual(same.value);
    expect(first.value).not.toEqual(otherTenant.value);
    expect(first.value).not.toEqual(otherType.value);
    expect(Object.keys(first)).toEqual(['keyVersion', 'value']);

    await createIdentifierBlindIndex(recordingProvider, {
      tenantId: tenantA, type: 'nrc', value: 'TS0001/01/1', key: indexKey,
    });
    expect(messages[0]).toEqual(Buffer.concat([
      Buffer.from('phase1-identifier-index-v1\0', 'ascii'),
      Buffer.from(tenantA.replaceAll('-', ''), 'hex'),
      Buffer.from([0, 3]), Buffer.from('nrc', 'ascii'), Buffer.from('TS0001/01/1', 'utf8'),
    ]));
  });

  it('scopes the digest to the blind-index key version', async () => {
    const active = await createIdentifierBlindIndex(provider, {
      tenantId: tenantA, type: 'nrc', value: 'TS0001/01/1', key: indexKey,
    });
    const rotated = await createIdentifierBlindIndex(provider, {
      tenantId: tenantA, type: 'nrc', value: 'TS0001/01/1',
      key: { version: 'test-hmac-v2', secret: Buffer.from('separate-blind-index-test-pepper-v2') },
    });

    expect(active.keyVersion).toBe('test-hmac-v1');
    expect(rotated.keyVersion).toBe('test-hmac-v2');
    expect(active.value).not.toEqual(rotated.value);
  });

  it('supports OpenBao managed blind-index keys without exposing key material to the application', async () => {
    const versions: string[] = [];
    const index = await createIdentifierBlindIndex({
      hmac: async () => Buffer.alloc(32),
      hmacWithVersion: async (_message, version) => { versions.push(version); return Buffer.alloc(32, 9); },
    }, {
      tenantId: tenantA, type: 'nrc', value: 'TS0001/01/1', key: { version: 'openbao-hmac-v2' },
    });
    expect(versions).toEqual(['openbao-hmac-v2']);
    expect(index.keyVersion).toBe('openbao-hmac-v2');
    expect(index.value).toEqual(Buffer.alloc(32, 9));
  });

  it('rejects encryption and blind-index secrets configured as the same value', () => {
    const rootKeyHex = 'cd'.repeat(32);
    expect(() => new LocalDevKeyProvider({
      rootKeyHex,
      pepper: Buffer.from(rootKeyHex, 'utf8'),
    })).toThrow('must be separate secrets');
  });

  it('rejects unversioned keys and invalid tenant identifiers before HMAC', async () => {
    await expect(createIdentifierBlindIndex(provider, {
      tenantId: 'not-a-uuid', type: 'nrc', value: 'TS0001/01/1', key: indexKey,
    })).rejects.toThrow('Tenant ID must be a UUID');
    await expect(createIdentifierBlindIndex(provider, {
      tenantId: tenantA, type: 'nrc', value: 'TS0001/01/1', key: { version: '', secret: indexKey.secret },
    })).rejects.toThrow('key version is invalid');
  });
});
