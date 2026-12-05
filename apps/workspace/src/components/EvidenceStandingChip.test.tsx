import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EvidenceStandingChip } from './EvidenceStandingChip.js';

describe('EvidenceStandingChip', () => {
  it('renders internal verification with a visible text label, shape, and accessible name', () => {
    const html = renderToStaticMarkup(React.createElement(EvidenceStandingChip, { standing: 'verified_internal' }));
    expect(html).toContain('Cooperative-verified (internal)');
    expect(html).toContain('data-shape="ringed-circle"');
    expect(html).toContain('aria-label="Cooperative-verified by the internal verifier; ringed-circle icon"');
    expect(html).toContain('aria-hidden="true"');
  });

  it('does not expose unknown raw status vocabulary', () => {
    const html = renderToStaticMarkup(React.createElement(EvidenceStandingChip, { standing: 'invented_status' }));
    expect(html).toContain('Status unavailable');
    expect(html).not.toContain('invented_status');
  });
});
