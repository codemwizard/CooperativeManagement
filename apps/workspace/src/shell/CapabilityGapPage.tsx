/**
 * apps/workspace/src/shell/CapabilityGapPage.tsx
 *
 * Placeholder page shown for every area not yet implemented.
 * WP-1.9.6
 */

import React from 'react';
import { BlockedActionMessage } from './BlockedActionMessage.js';

interface CapabilityGapPageProps {
  readonly module: string;
  readonly blockedAction?: boolean;
}

export function CapabilityGapPage({ module, blockedAction = false }: CapabilityGapPageProps): React.ReactElement {
  return (
    <div>
      <h1 tabIndex={-1}>{module}</h1>
      <div
        style={styles.gap}
        aria-label={`${module}: platform capability not implemented`}
        data-testid="capability-gap-chip"
      >
        <span style={styles.chipIcon} aria-hidden="true">⚠</span>
        <span>
          <strong>{module}:</strong> platform capability not implemented
        </span>
      </div>
      <p style={styles.note}>
        This area is on the roadmap. No invented flow is offered.
      </p>
      {blockedAction && <BlockedActionMessage
        actionLabel="Approve by-law amendment"
        reason="Needs Chairperson or Vice-Chairperson approval"
        capability="Chairperson or Vice-Chairperson authority"
        ruleCode="OFFICE_AUTHORITY_REQUIRED"
      />}
    </div>
  );
}

const styles = {
  gap: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    borderRadius: '0.25rem',
    background: '#fff8e1',
    color: '#7a4f00',
    border: '1px solid #ffe082',
    fontSize: '0.875rem',
    fontWeight: 500,
    marginTop: '1rem',
  },
  chipIcon: {
    fontSize: '1rem',
  },
  note: {
    color: '#626a70',
    fontSize: '0.875rem',
    marginTop: '1rem',
  },
};

