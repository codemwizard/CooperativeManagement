import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function renderDemoPanel(onReset?: () => Promise<void>): Promise<{ root: Root; container: HTMLDivElement }> {
  vi.resetModules();
  vi.stubEnv('VITE_DEMO', 'true');
  const { DemoPanel } = await import('./DemoPanel.js');
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => { root.render(<DemoPanel currentDate="2026-02-03" {...(onReset ? { onReset } : {})} />); });
  return { root, container };
}

afterEach(() => {
  vi.unstubAllEnvs();
  document.body.replaceChildren();
});

describe('WP6.2 demo panel controls', () => {
  it('requires confirmation, calls the server reset only on confirm, and announces success', async () => {
    const reset = vi.fn(async () => undefined);
    const { root, container } = await renderDemoPanel(reset);
    expect(container.querySelector('[data-testid="demo-panel"]')).not.toBeNull();
    expect(container.textContent).toContain('Date: 2026-02-03');
    expect(container.textContent).toContain('Synthetic demo tenant');
    expect(container.textContent).toContain('control fixture only');
    await act(async () => { container.querySelector<HTMLButtonElement>('button[title^="Reset"]')?.click(); });
    expect(reset).not.toHaveBeenCalled();
    expect(container.textContent).toContain('Reset the synthetic demo fixture?');
    await act(async () => { [...container.querySelectorAll('button')].find((button) => button.textContent === 'Yes, reset')?.click(); });
    expect(reset).toHaveBeenCalledOnce();
    expect(container.textContent).toContain('Demo fixture reset.');
    expect(container.textContent).toContain('Date: 2026-01-01');
    expect((container.querySelector('select') as HTMLSelectElement).value).toBe('secretary');
    await act(async () => root.unmount());
  });

  it('announces a denied server reset and never claims success', async () => {
    const reset = vi.fn(async () => { throw new Error('NOT_AUTHORIZED'); });
    const { root, container } = await renderDemoPanel(reset);
    await act(async () => { container.querySelector<HTMLButtonElement>('button[title^="Reset"]')?.click(); });
    await act(async () => { [...container.querySelectorAll('button')].find((button) => button.textContent === 'Yes, reset')?.click(); });
    expect(container.textContent).toContain('Demo reset was denied or failed.');
    expect(container.textContent).not.toContain('Demo fixture reset.');
    await act(async () => root.unmount());
  });
});
