import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EvidenceStandingChip } from './EvidenceStandingChip.js';

describe('EvidenceStandingChip', () => {
  it.each([
    ['asserted', 'Self-declared', 'half-filled'],
    ['supported', 'Supported (proof attached)', 'half-filled'],
    ['awaiting_duty_submission', 'Working copy, outside Secretary process', 'dashed-outline'],
    ['draft_submitted', 'Draft, awaiting approval', 'open-square'],
    ['approved_official', 'Official cooperative record', 'filled-square'],
    ['verified_internal', 'Cooperative-verified (internal)', 'ringed-circle'],
    ['held_draft', 'Held as draft: by-law not amended', 'hourglass'],
    ['disputed', 'Disputed', 'triangle'],
  ])('renders %s with visible text and a distinct shape', (standing, text, shape) => {
    const html = renderToStaticMarkup(React.createElement(EvidenceStandingChip, { standing }));
    expect(html).toContain(text);
    expect(html).toContain(`data-shape="${shape}"`);
    expect(html).toContain('aria-label=');
    expect(html).toContain('aria-hidden="true"');
  });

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
