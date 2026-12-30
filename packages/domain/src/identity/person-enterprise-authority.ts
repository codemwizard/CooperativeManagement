export interface PersonEnterpriseAuthorityVersion {
  relationshipId: string;
  authority: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  revokedAt: string | null;
  evidenceVersionId: string;
  evidenceSupported: boolean;
  evidenceDisputed: boolean;
}

export type PersonEnterpriseAuthorityDecisionReason =
  | 'effective_supported_authority'
  | 'no_effective_authority'
  | 'unsupported_evidence'
  | 'disputed_evidence'
  | 'conflicting_authority';

export function evaluatePersonEnterpriseAuthority(input: {
  authority: string;
  evaluatedAt: string;
  versions: readonly PersonEnterpriseAuthorityVersion[];
}): { authorized: boolean; relationshipId: string | null; authority: string; evaluatedAt: string;
  evidenceVersionId: string | null; reason: PersonEnterpriseAuthorityDecisionReason } {
  const evaluatedAt = new Date(input.evaluatedAt);
  if (!Number.isFinite(evaluatedAt.getTime())) throw new TypeError('Authority evaluation time must be a valid timestamp.');
  const timestamp = evaluatedAt.toISOString();
  const effective = input.versions.filter((version) => {
    if (version.authority !== input.authority || version.revokedAt) return false;
    const from = new Date(version.effectiveFrom).getTime();
    const until = version.effectiveUntil === null ? Number.POSITIVE_INFINITY : new Date(version.effectiveUntil).getTime();
    return Number.isFinite(from) && from <= evaluatedAt.getTime() && evaluatedAt.getTime() < until;
  });
  if (effective.length > 1) return { authorized: false, relationshipId: null, authority: input.authority,
    evaluatedAt: timestamp, evidenceVersionId: null, reason: 'conflicting_authority' };
  const version = effective[0];
  if (!version) return { authorized: false, relationshipId: null, authority: input.authority,
    evaluatedAt: timestamp, evidenceVersionId: null, reason: 'no_effective_authority' };
  if (version.evidenceDisputed) return { authorized: false, relationshipId: version.relationshipId,
    authority: input.authority, evaluatedAt: timestamp, evidenceVersionId: version.evidenceVersionId, reason: 'disputed_evidence' };
  if (!version.evidenceSupported) return { authorized: false, relationshipId: version.relationshipId,
    authority: input.authority, evaluatedAt: timestamp, evidenceVersionId: version.evidenceVersionId, reason: 'unsupported_evidence' };
  return { authorized: true, relationshipId: version.relationshipId, authority: input.authority,
    evaluatedAt: timestamp, evidenceVersionId: version.evidenceVersionId, reason: 'effective_supported_authority' };
}
