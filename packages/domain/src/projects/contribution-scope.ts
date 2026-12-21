export interface ContributionScope {
  readonly projectId: string;
  readonly activityClasses: readonly string[];
  readonly recordTypes: readonly string[];
  readonly operations: readonly string[];
  readonly locationIds: readonly string[];
  readonly agreementBases: readonly string[];
  readonly effectiveFrom: string;
  readonly effectiveUntil: string | null;
  readonly restrictions: readonly string[];
}

export interface ContributionScopeVersion {
  readonly version: number;
  readonly scope: ContributionScope;
}

export interface ContributionActionRequest {
  readonly projectId: string;
  readonly activityClass: string;
  readonly recordType: string;
  readonly operation: string;
  readonly locationId: string;
  readonly agreementBasis: string;
  readonly at: string;
}

export type ContributionAuthorization =
  | { readonly allowed: true }
  | { readonly allowed: false; readonly reason: string };

const privilegedOperations = new Set([
  'administer_project', 'create_project', 'manage_assignments', 'manage_scope',
  'manage_access_policy', 'approve_legal_authority', 'sign_agreement', 'issue_guarantee',
]);

function validUtcInstant(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value;
}

function nonEmptyUniqueStrings(value: unknown, name: string): asserts value is readonly string[] {
  if (!Array.isArray(value) || value.length === 0 || value.some((item) => typeof item !== 'string' || !item.trim() || item !== item.trim())) {
    throw new Error(`Contribution scope ${name} must contain non-empty trimmed strings.`);
  }
  if (new Set(value).size !== value.length) throw new Error(`Contribution scope ${name} cannot contain duplicates.`);
}

export function validateContributionScope(value: unknown): ContributionScope {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Contribution scope must be an object.');
  const candidate = value as Record<string, unknown>;
  const allowedKeys = new Set(['projectId', 'activityClasses', 'recordTypes', 'operations', 'locationIds', 'agreementBases', 'effectiveFrom', 'effectiveUntil', 'restrictions']);
  if (Object.keys(candidate).some((key) => !allowedKeys.has(key))) throw new Error('Contribution scope contains an unknown dimension.');
  if (typeof candidate.projectId !== 'string' || !candidate.projectId.trim()) throw new Error('Contribution scope projectId is required.');
  for (const key of ['activityClasses', 'recordTypes', 'operations', 'locationIds', 'agreementBases']) nonEmptyUniqueStrings(candidate[key], key);
  if (candidate.restrictions === undefined) throw new Error('Contribution scope restrictions must be declared (an empty list is allowed).');
  if (!Array.isArray(candidate.restrictions) || candidate.restrictions.some((item) => typeof item !== 'string' || !item.trim() || item !== item.trim())
    || new Set(candidate.restrictions).size !== candidate.restrictions.length) {
    throw new Error('Contribution scope restrictions must contain unique non-empty trimmed strings.');
  }
  if (!validUtcInstant(candidate.effectiveFrom)) throw new Error('Contribution scope effectiveFrom must be a canonical UTC instant.');
  if (candidate.effectiveUntil !== null && !validUtcInstant(candidate.effectiveUntil)) throw new Error('Contribution scope effectiveUntil must be null or a canonical UTC instant.');
  if (typeof candidate.effectiveUntil === 'string' && candidate.effectiveUntil <= candidate.effectiveFrom) throw new Error('Contribution scope effective interval must be positive.');
  return candidate as unknown as ContributionScope;
}

export function authorizeContributionAction(scopeInput: ContributionScope, request: ContributionActionRequest): ContributionAuthorization {
  const scope = validateContributionScope(scopeInput);
  if (!validUtcInstant(request.at)) return { allowed: false, reason: 'INVALID_EFFECTIVE_INSTANT' };
  if (privilegedOperations.has(request.operation)) return { allowed: false, reason: 'PRIVILEGED_OPERATION_NOT_GRANTED_BY_CONTRIBUTION_SCOPE' };
  if (request.projectId !== scope.projectId) return { allowed: false, reason: 'PROJECT_OUTSIDE_SCOPE' };
  if (!scope.activityClasses.includes(request.activityClass)) return { allowed: false, reason: 'ACTIVITY_CLASS_OUTSIDE_SCOPE' };
  if (!scope.recordTypes.includes(request.recordType)) return { allowed: false, reason: 'RECORD_TYPE_OUTSIDE_SCOPE' };
  if (!scope.operations.includes(request.operation)) return { allowed: false, reason: 'OPERATION_OUTSIDE_SCOPE' };
  if (!scope.locationIds.includes(request.locationId)) return { allowed: false, reason: 'LOCATION_OUTSIDE_SCOPE' };
  if (!scope.agreementBases.includes(request.agreementBasis)) return { allowed: false, reason: 'AGREEMENT_BASIS_OUTSIDE_SCOPE' };
  if (request.at < scope.effectiveFrom || (scope.effectiveUntil !== null && request.at >= scope.effectiveUntil)) return { allowed: false, reason: 'SCOPE_NOT_EFFECTIVE' };
  return { allowed: true };
}

export function resolveContributionScopeVersion(versions: readonly ContributionScopeVersion[], at: string): ContributionScopeVersion | undefined {
  if (!validUtcInstant(at)) throw new Error('Contribution scope resolution instant must be canonical UTC.');
  const ordered = [...versions].sort((left, right) => left.version - right.version);
  for (let index = 0; index < ordered.length; index += 1) {
    const current = ordered[index]!;
    validateContributionScope(current.scope);
    if (!Number.isSafeInteger(current.version) || current.version < 1) throw new Error('Contribution scope version must be a positive integer.');
    if (index > 0) {
      const previous = ordered[index - 1]!;
      if (previous.scope.projectId !== current.scope.projectId) throw new Error('Contribution scope versions must name one project.');
      if (previous.version >= current.version || previous.scope.effectiveFrom >= current.scope.effectiveFrom) throw new Error('Contribution scope versions must increase with effective time.');
    }
  }
  const effective = [...ordered].reverse().find(({ scope }) => at >= scope.effectiveFrom);
  if (!effective || (effective.scope.effectiveUntil !== null && at >= effective.scope.effectiveUntil)) return undefined;
  return effective;
}
