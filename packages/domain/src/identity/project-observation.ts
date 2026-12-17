import type { CooperativeProject } from './project-membership.js';

export type ProjectObservationField = 'ownershipClass';

/** Build the only WP-V5-01 project observation field currently approved for the
 * synthetic profile. Source IDs, tenant IDs, owner IDs, and raw project data are
 * deliberately not part of the recipient projection. */
export function createSyntheticProjectObservation(input: {
  readonly project: CooperativeProject;
  readonly sourceAuthorizationEvidenceRef: string;
  readonly selectedFields: readonly ProjectObservationField[];
}) {
  if (!input.sourceAuthorizationEvidenceRef.trim()) throw new TypeError('Source authorization evidence is required');
  if (input.project.ownerKind !== 'enterprise') throw new TypeError('Only an independent enterprise project may use this observation profile');
  if (input.selectedFields.length === 0 || input.selectedFields.some((field) => field !== 'ownershipClass')) {
    throw new TypeError('The synthetic observation profile contains a field outside its allow-list');
  }
  return {
    profile: 'wp-v5-01-independent-project-observation-v1',
    fields: { ownershipClass: 'independent_enterprise_project' as const },
    sourceAuthorization: 'recorded',
    sourceTenantLoginCreated: false,
    rawRecordBrowserCreated: false,
    crossTenantReferenceCreated: false,
  };
}
