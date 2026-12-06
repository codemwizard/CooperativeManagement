import { describe, expect, it } from 'vitest';
import { presentInstitutionalEvidence } from './present-institutional-evidence.js';

describe('presentInstitutionalEvidence', () => {
  it('uses the accepted cooperative-verification limitation without implying independent verification', () => {
    expect(presentInstitutionalEvidence({ standing: 'verified_internal' })).toEqual({
      label: 'Cooperative-verified, not independent; your own due diligence applies',
      canClaimIndependentVerification: false,
    });
  });

  it('does not turn unsupported or unknown status values into institutional claims', () => {
    expect(presentInstitutionalEvidence({ standing: 'invented_status' })).toEqual({
      label: 'Evidence status unavailable',
      canClaimIndependentVerification: false,
    });
  });
});
