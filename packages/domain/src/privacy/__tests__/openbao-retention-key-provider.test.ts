import { describe, expect, it, vi } from 'vitest';
import { OpenBaoRetentionKeyProvider } from '../openbao-retention-key-provider.js';

describe('OpenBaoRetentionKeyProvider', () => {
  it('creates an isolated retention-unit key, encrypts, and permanently destroys its decrypt capability', async () => {
    const keys = new Set<string>();
    const destroyed = new Set<string>();
    const calls: { method: string; url: string }[] = [];
    const fetchMock: typeof fetch = vi.fn(async (input, init) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      calls.push({ method, url });
      const segments = new URL(url).pathname.split('/');
      const keySegment = segments.includes('keys') ? segments[segments.indexOf('keys') + 1] : segments.at(-1);
      const keyName = decodeURIComponent(keySegment ?? '');
      if (url.includes('/keys/') && method === 'GET') {
        return keys.has(keyName) ? Response.json({ data: { name: keyName } }) : new Response('', { status: 404 });
      }
      if (/\/keys\/[^/]+$/.test(url) && method === 'POST') {
        keys.add(keyName);
        return Response.json({});
      }
      if (/\/keys\/[^/]+\/config$/.test(url) && method === 'POST') return Response.json({});
      if (url.includes('/encrypt/') && method === 'POST') {
        const body = JSON.parse(String(init?.body)) as { plaintext: string };
        return Response.json({ data: { ciphertext: `vault:v1:${body.plaintext}` } });
      }
      if (url.includes('/decrypt/') && method === 'POST') {
        if (destroyed.has(keyName) || !keys.has(keyName)) return new Response('', { status: 404 });
        const body = JSON.parse(String(init?.body)) as { ciphertext: string };
        return Response.json({ data: { plaintext: body.ciphertext.slice('vault:v1:'.length) } });
      }
      if (/\/keys\/[^/]+$/.test(url) && method === 'DELETE') {
        keys.delete(keyName);
        destroyed.add(keyName);
        return Response.json({});
      }
      return new Response('', { status: 404 });
    });
    const makeProvider = () => new OpenBaoRetentionKeyProvider({
      address: 'http://127.0.0.1:8200', token: 'synthetic-test-token', fetch: fetchMock,
    });
    const provider = makeProvider();
    const keyRef = 'random-retention-unit-uuid';
    const plaintext = Buffer.from('synthetic personal payload');

    const ciphertext = await provider.encrypt(plaintext, keyRef);
    expect(await provider.decrypt(ciphertext, keyRef)).toEqual(plaintext);
    await provider.deleteKey(keyRef);

    const restartedProvider = makeProvider();
    await expect(restartedProvider.decrypt(ciphertext, keyRef)).rejects.toMatchObject({ code: 'KEY_DELETED' });
    await expect(restartedProvider.encrypt(plaintext, keyRef)).rejects.toMatchObject({ code: 'KEY_DELETED' });
    expect(calls.some((call) => call.method === 'DELETE' && call.url.includes('/keys/'))).toBe(true);
    expect(keys.size).toBe(1); // only the external destruction marker remains
  });

  it('uses different Transit key names for different retention units', async () => {
    const urls: string[] = [];
    const methods: string[] = [];
    const fetchMock: typeof fetch = vi.fn(async (input, init) => {
      const url = String(input);
      urls.push(url);
      methods.push(init?.method ?? 'GET');
      if (url.includes('/keys/') && init?.method === 'GET') return new Response('', { status: 404 });
      if (/\/keys\/[^/]+$/.test(url) || /\/keys\/[^/]+\/config$/.test(url)) return Response.json({});
      if (url.includes('/encrypt/')) return Response.json({ data: { ciphertext: 'vault:v1:synthetic' } });
      return new Response('', { status: 404 });
    });
    const provider = new OpenBaoRetentionKeyProvider({
      address: 'http://127.0.0.1:8200', token: 'synthetic-test-token', fetch: fetchMock,
    });
    await provider.encrypt(Buffer.from('a'), 'retention-unit-a');
    await provider.encrypt(Buffer.from('b'), 'retention-unit-b');
    const keyUrls = urls.filter((url, index) => /\/keys\/[^/]+$/.test(url) && methods[index] === 'POST');
    expect(keyUrls).toHaveLength(2);
    expect(keyUrls[0]).not.toBe(keyUrls[1]);
    expect(keyUrls.join(' ')).not.toContain('retention-unit-a');
    expect(keyUrls.join(' ')).not.toContain('retention-unit-b');
  });

  it('does not treat a tombstone as successful destruction when the original Transit key still exists', async () => {
    const keys=new Set<string>();
    const fetchMock: typeof fetch = vi.fn(async (input, init) => {
      const url=String(input);
      const name=decodeURIComponent(new URL(url).pathname.split('/').at(-1)!);
      if (url.includes('/keys/') && init?.method==='GET') return keys.has(name)?Response.json({data:{name}}):new Response('',{status:404});
      if (/\/keys\/[^/]+$/.test(url) && init?.method==='POST') { keys.add(name); return Response.json({}); }
      if (/\/config$/.test(url) && init?.method==='POST') return Response.json({});
      if (url.includes('/encrypt/') && init?.method==='POST') return Response.json({data:{ciphertext:'vault:v1:synthetic'}});
      if (/\/keys\/[^/]+$/.test(url) && init?.method==='DELETE') return new Response('',{status:500});
      return new Response('',{status:404});
    });
    const provider=new OpenBaoRetentionKeyProvider({address:'http://127.0.0.1:8200',token:'synthetic-test-token',fetch:fetchMock});
    const keyRef='retention-unit-failure';
    await provider.encrypt(Buffer.from('synthetic'),keyRef);
    await expect(provider.deleteKey(keyRef)).rejects.toMatchObject({code:'KEY_NOT_FOUND'});
  });
});
