import { describe, expect, it } from 'vitest';
import { evaluatePersonEnterpriseAuthority, type PersonEnterpriseAuthorityVersion } from '../person-enterprise-authority.js';

const active: PersonEnterpriseAuthorityVersion = {
  relationshipId: 'relationship-1', authority: 'director', effectiveFrom: '2026-01-01T00:00:00.000Z',
  effectiveUntil: '2027-01-01T00:00:00.000Z', revokedAt: null, evidenceVersionId: 'evidence-version-1',
  evidenceSupported: true, evidenceDisputed: false,
};

describe('effective person-enterprise authority', () => {
  it('requires role match, effective time, evidence support, and the exact version', () => {
    expect(evaluatePersonEnterpriseAuthority({ authority: 'director', evaluatedAt: '2026-12-16T12:00:00Z', versions: [active] }))
      .toMatchObject({ authorized: true, evidenceVersionId: 'evidence-version-1', reason: 'effective_supported_authority' });
    expect(evaluatePersonEnterpriseAuthority({ authority: 'director', evaluatedAt: '2025-12-31T23:59:59Z', versions: [active] }).reason).toBe('no_effective_authority');
    expect(evaluatePersonEnterpriseAuthority({ authority: 'director', evaluatedAt: '2027-01-01T00:00:00Z', versions: [active] }).reason).toBe('no_effective_authority');
    expect(evaluatePersonEnterpriseAuthority({ authority: 'owner', evaluatedAt: '2026-12-16T12:00:00Z', versions: [active] }).reason).toBe('no_effective_authority');
  });

  it('fails closed for revoked, unsupported, disputed, or conflicting authority', () => {
    expect(evaluatePersonEnterpriseAuthority({ authority: 'director', evaluatedAt: '2026-12-16T12:00:00Z', versions: [{ ...active, revokedAt: '2026-12-01T00:00:00Z' }] }).reason).toBe('no_effective_authority');
    expect(evaluatePersonEnterpriseAuthority({ authority: 'director', evaluatedAt: '2026-12-16T12:00:00Z', versions: [{ ...active, evidenceSupported: false }] }).reason).toBe('unsupported_evidence');
    expect(evaluatePersonEnterpriseAuthority({ authority: 'director', evaluatedAt: '2026-12-16T12:00:00Z', versions: [{ ...active, evidenceDisputed: true }] }).reason).toBe('disputed_evidence');
    expect(evaluatePersonEnterpriseAuthority({ authority: 'director', evaluatedAt: '2026-12-16T12:00:00Z', versions: [active, { ...active, relationshipId: 'relationship-2' }] }).reason).toBe('conflicting_authority');
  });
});
