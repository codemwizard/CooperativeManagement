import {
  authorizeContributionAction,
  resolveContributionScopeVersion,
  type ContributionActionRequest,
  type ContributionScopeVersion,
} from './contribution-scope.js';

export type ActivityScopeAuthorization =
  | { readonly allowed: true; readonly scopeVersion: number }
  | { readonly allowed: false; readonly reason: string };

export type ActivityScopeRequest = Omit<ContributionActionRequest, 'at'> & { readonly occurredAt: string };

/** Resolves and enforces the immutable assignment-scope version at activity time. */
export function authorizeActivityRecord(
  versions: readonly ContributionScopeVersion[],
  request: ActivityScopeRequest,
): ActivityScopeAuthorization {
  const effective = resolveContributionScopeVersion(versions, request.occurredAt);
  if (!effective) return { allowed: false, reason: 'NO_EFFECTIVE_CONTRIBUTION_SCOPE' };
  const authorization = authorizeContributionAction(effective.scope, {
    projectId: request.projectId,
    activityClass: request.activityClass,
    recordType: request.recordType,
    operation: request.operation,
    locationId: request.locationId,
    agreementBasis: request.agreementBasis,
    at: request.occurredAt,
  });
  return authorization.allowed ? { allowed: true, scopeVersion: effective.version } : authorization;
}
