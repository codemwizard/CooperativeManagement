export interface InstitutionalEvidencePresentation {
  readonly label: string;
  readonly canClaimIndependentVerification: false;
}

/** Restricts institutional claims to a single accepted audience-relative statement. */
export function presentInstitutionalEvidence(input: { readonly standing: string }): InstitutionalEvidencePresentation {
  if (input.standing === 'verified_internal') {
    return {
      label: 'Cooperative-verified, not independent; your own due diligence applies',
      canClaimIndependentVerification: false,
    };
  }

  return { label: 'Evidence status unavailable', canClaimIndependentVerification: false };
}
