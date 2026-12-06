import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BlockedActionMessage } from './BlockedActionMessage.js';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mounted: Array<{ root: Root; container: HTMLDivElement }> = [];

async function renderBlockedAction() {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  mounted.push({ root, container });
  await act(async () => root.render(
    <BlockedActionMessage
      actionLabel="Approve by-law amendment"
      reason="Needs Chairperson or Vice-Chairperson approval"
      capability="Approve amendments"
      ruleCode="AUTHORITY_REQUIRED"
    />,
  ));
  return container;
}

afterEach(async () => {
  for (const { root } of mounted.splice(0)) await act(async () => root.unmount());
  document.body.replaceChildren();
});

describe('BlockedActionMessage', () => {
  it('keeps the action focusable but disabled, announces the reason, and preserves focus without invoking an action', async () => {
    const request = vi.fn();
    vi.stubGlobal('fetch', request);
    const container = await renderBlockedAction();
    const action = container.querySelector<HTMLButtonElement>('button');
    expect(action).not.toBeNull();
    action!.focus();
    await act(async () => action!.click());

    expect(action!.getAttribute('aria-disabled')).toBe('true');
    expect(action!.disabled).toBe(false);
    expect(document.activeElement).toBe(action);
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Needs Chairperson or Vice-Chairperson approval');
    expect(container.textContent).toContain('Approve amendments');
    expect(container.querySelector('code')?.textContent).toBe('AUTHORITY_REQUIRED');
    expect(request).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
