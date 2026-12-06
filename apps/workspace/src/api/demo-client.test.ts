import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthenticationApiError, readDemoResetAvailability, resetDemoFixture } from './auth-client.js';

afterEach(() => vi.restoreAllMocks());

describe('WP6.2 demo reset client', () => {
  it('shows controls only when the authenticated server reports configured reset authority', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({ available: true }), { status: 200 }));
    await expect(readDemoResetAvailability()).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledWith('/demo/status', { credentials: 'same-origin', cache: 'no-store' });
  });

  it('hides controls when the server denies the configured reset scope', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({ code: 'NOT_AUTHORIZED' }), { status: 403 }));
    await expect(readDemoResetAvailability()).resolves.toBe(false);
  });

  it('uses the same-origin CSRF flow and sends no actor or tenant identity', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(48) }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    await resetDemoFixture();
    expect(fetchMock).toHaveBeenNthCalledWith(1, '/auth/csrf', expect.objectContaining({ credentials: 'same-origin', cache: 'no-store' }));
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/demo/reset', expect.objectContaining({
      method: 'POST', credentials: 'same-origin', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': 'c'.repeat(48) }, body: '{}',
    }));
  });

  it('surfaces server denial without claiming the reset succeeded', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(48) }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ code: 'NOT_AUTHORIZED' }), { status: 403 }));
    await expect(resetDemoFixture()).rejects.toMatchObject({ code: 'NOT_AUTHORIZED', status: 403 });
  });
});
