import React, { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { ProvenanceDrawer, type ProvenanceFacts } from './ProvenanceDrawer.js';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mounted: Array<{ root: Root; container: HTMLDivElement }> = [];

async function renderDrawer(facts: ProvenanceFacts) {
  const trigger = document.createElement('button');
  trigger.textContent = 'Open provenance';
  document.body.append(trigger);
  trigger.focus();
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  mounted.push({ root, container });
  await act(async () => root.render(<DrawerHarness facts={facts} />));
  return { container, trigger };
}

function DrawerHarness({ facts }: { facts: ProvenanceFacts }) {
  const [open, setOpen] = useState(true);
  return open ? <ProvenanceDrawer facts={facts} onClose={() => setOpen(false)} /> : null;
}

afterEach(async () => {
  for (const { root } of mounted.splice(0)) await act(async () => root.unmount());
  document.body.replaceChildren();
});

describe('ProvenanceDrawer', () => {
  it('shows authorized source and assessment facts in separate lifecycle sections and labels absent facts unavailable', async () => {
    const { container } = await renderDrawer({
      audience: 'cooperative',
      source: { reference: 'EVD-SYN-001', version: '2', suppliedAt: '2026-12-01T10:00:00.000Z' },
      assessment: { state: 'supports_claim', assessedAt: '2026-12-02T10:00:00.000Z', scope: 'Financial statement completeness', assuranceClass: 'cooperative-internal' },
      verifier: null,
      institutionalDecision: null,
      disputes: null,
      history: null,
      dutyProcess: null,
      limitation: 'Internal cooperative assessment only.',
    });

    expect(container.querySelector('[role="dialog"]')?.getAttribute('aria-labelledby')).toBeTruthy();
    expect(container.textContent).toContain('EVD-SYN-001');
    expect(container.textContent).toContain('Version 2');
    expect(container.textContent).toContain('Source evidence');
    expect(container.textContent).toContain('Assessment');
    expect(container.textContent).toContain('Verifier action');
    expect(container.textContent).toContain('Institutional decision');
    expect(container.textContent).toContain('Unavailable');
    expect(container.textContent).toContain('Internal cooperative assessment only.');
    expect(container.textContent).not.toContain('Full provenance drawer: Phase 2');
  });

  it('masks actor identity and evidence content for institutional audiences', async () => {
    const { container } = await renderDrawer({
      audience: 'institutional',
      source: { reference: 'EVD-SYN-002', version: '1', suppliedAt: null },
      assessment: { state: 'supports_claim', assessedAt: null, scope: null, assuranceClass: 'cooperative-internal' },
      verifier: { name: 'PII_CANARY_VERIFIER', institution: 'Internal Cooperative' },
      institutionalDecision: null,
      disputes: null,
      history: null,
      dutyProcess: null,
      limitation: 'Cooperative-verified, not independent.',
    });

    expect(container.textContent).toContain('EVD-SYN-002');
    expect(container.textContent).not.toContain('PII_CANARY_VERIFIER');
    expect(container.textContent).not.toContain('Internal Cooperative');
  });

  it('traps Tab, closes on Escape, and returns focus to its trigger', async () => {
    const { container, trigger } = await renderDrawer({
      audience: 'cooperative', source: null, assessment: null, verifier: null,
      institutionalDecision: null, disputes: null, history: null, dutyProcess: null, limitation: null,
    });
    const dialog = container.querySelector<HTMLElement>('[role="dialog"]')!;
    const close = container.querySelector<HTMLButtonElement>('button[aria-label="Close provenance drawer"]')!;
    expect(document.activeElement).toBe(close);
    close.focus();
    await act(async () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })));
    expect(document.activeElement).toBe(close);
    await act(async () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(trigger.isConnected).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });
});
