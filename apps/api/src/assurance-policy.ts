export type ReuseMode = 'record_only' | 'warn' | 'block';

export interface ProjectAssurancePolicyInput {
  readonly jurisdiction: string;
  readonly activityType: string;
  readonly instrumentType: string;
  readonly sameVerifierReuseMode: ReuseMode;
  readonly configuredRuleRef?: string;
}

export interface EffectiveReusePolicy {
  readonly mode: ReuseMode;
  readonly mandatory: boolean;
  readonly ruleRef: string;
  readonly rationale: string;
}

/** Resolve the rule that applies to verifier reuse for one project profile. */
export function resolveSameVerifierReusePolicy(
  profile?: ProjectAssurancePolicyInput,
): EffectiveReusePolicy {
  const jurisdiction = profile?.jurisdiction.trim().toUpperCase();
  const activityType = profile?.activityType.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (jurisdiction === 'ZM'
    && ['carbon_credit_generation', 'carbon_credits', 'carbon_credit_activity'].includes(activityType ?? '')) {
    return {
      mode: 'block',
      mandatory: true,
      ruleRef: 'ZM-SI-5-2026-REG-26',
      rationale: 'Zambia SI No. 5 of 2026 regulation 26 bars a verifier involved in validation from verification of the same carbon credit generation activity.',
    };
  }

  if (!profile) {
    return {
      mode: 'record_only',
      mandatory: false,
      ruleRef: 'SYMPHONY-DEFAULT-RECORD-ONLY',
      rationale: 'No project assurance profile is configured; verifier engagement history is recorded without a reuse restriction.',
    };
  }

  return {
    mode: profile.sameVerifierReuseMode,
    mandatory: false,
    ruleRef: profile.configuredRuleRef ?? `PROJECT-PROFILE:${profile.instrumentType}`,
    rationale: `The versioned project assurance profile selects ${profile.sameVerifierReuseMode} for same-verifier validation/verification reuse.`,
  };
}
