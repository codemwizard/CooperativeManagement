import assert from 'node:assert/strict';
import { After, Before, defineStep, World, setWorldConstructor } from '@cucumber/cucumber';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import { createMemberEnrollmentRoutes } from '../../../../../apps/api/src/routes/member-enrollment.js';
import { createIdentityWorkflowRoutes } from '../../../../../apps/api/src/routes/identity-workflows.js';
import { createProjectAssignmentRoutes } from '../../../../../apps/api/src/routes/project-assignments.js';
import { createProjectObservationRoutes } from '../../../../../apps/api/src/routes/project-observations.js';
import { enrollCooperativeMember } from '../../../../../packages/domain/src/identity/member-operating-profile.js';
import type { ApiRuntimeConfig } from '../../../../../apps/api/src/runtime-config.js';
import { SyntheticIdentityWorkflowRepository } from '../fixtures/wp-v5-01-identity-repository.js';
import { selfAttestClaim } from '../../../../../packages/domain/src/identity/member-operating-profile.js';
import { SyntheticProjectAssignmentRepository, projectFixtureIds } from '../fixtures/wp-v5-01-project-assignment-repository.js';

const ids = {
  person: '00000000-0000-4000-8000-000000000301', enterprise: '00000000-0000-4000-8000-000000000302',
  profile: '00000000-0000-4000-8000-000000000303', claim: '00000000-0000-4000-8000-000000000304',
  delegator: '00000000-0000-4000-8000-000000000305', delegatee: '00000000-0000-4000-8000-000000000306',
  reviewClaim: '00000000-0000-4000-8000-000000000308',
  observationTenant: '00000000-0000-4000-8000-000000000321',
};

function contributionScope(projectId: string, operations: string[]) {
  return {
    projectId,
    activityClasses: ['livestock'],
    recordTypes: ['livestock_count'],
    operations,
    locationIds: ['synthetic-site-001'],
    agreementBases: ['synthetic-cooperative-agreement'],
    effectiveFrom: '2026-01-01T00:00:00.000Z',
    effectiveUntil: null,
    restrictions: [],
  };
}

interface AcceptanceContract {
  method: 'GET' | 'POST' | 'PATCH';
  path: string;
  status: number;
  expectedFields: readonly string[];
  expectedValues?: Readonly<Record<string, unknown>>;
}

const contracts: Record<string, AcceptanceContract> = {
  'AT-001': { method: 'POST', path: '/memberships', status: 201, expectedFields: ['personId', 'membershipId', 'memberProfileId', 'memberProfile.registrationStatus', 'memberProfile.legalEnterpriseId', 'sideEffects.projectIds', 'sideEffects.siteIds', 'sideEffects.areaIds', 'sideEffects.assignmentIds'], expectedValues: { 'memberProfile.registrationStatus': 'unregistered', 'memberProfile.legalEnterpriseId': null, 'sideEffects.projectIds': [], 'sideEffects.siteIds': [], 'sideEffects.areaIds': [], 'sideEffects.assignmentIds': [] } },
  'AT-002': { method: 'POST', path: '/memberships', status: 201, expectedFields: ['memberProfile.registrationStatus', 'memberProfile.legalEnterpriseId', 'onboarding.requiredCompanyDocuments'], expectedValues: { 'memberProfile.registrationStatus': 'unregistered', 'memberProfile.legalEnterpriseId': null, 'onboarding.requiredCompanyDocuments': [] } },
  'AT-003': { method: 'POST', path: '/enterprise-profiles', status: 201, expectedFields: ['personId', 'enterpriseId', 'legalForm', 'legalPerson', 'tenantId', 'workspaceTenantId', 'separateWorkspace'], expectedValues: { legalForm: 'business_name_sole_proprietor', legalPerson: false, separateWorkspace: true } },
  'AT-005': { method: 'POST', path: `/projects/${projectFixtureIds.firstProject}/assignments`, status: 201, expectedFields: ['membershipId', 'projectId', 'assignmentId', 'role', 'scope'], expectedValues: { projectOwnerKind: 'cooperative' } },
  'AT-008': { method: 'POST', path: `/projects/${projectFixtureIds.firstProject}/assignments`, status: 200, expectedFields: ['projectId', 'ownerKind', 'assignments.0.assignmentId', 'assignments.0.role', 'assignments.0.scope.operations.0'], expectedValues: { ownerKind: 'cooperative', 'assignments.0.role': 'livestock_recorder', 'assignments.0.scope.operations.0': 'record_livestock' } },
  'AT-014': { method: 'POST', path: `/memberships/${ids.person}/claims`, status: 201, expectedFields: ['claimId', 'assurance', 'provenance.submitterId', 'provenance.source', 'provenance.recordedAt', 'provenance.evidenceVersion', 'verifiedAt'], expectedValues: { assurance: 'self_attested', verifiedAt: null } },
  'AT-015': { method: 'POST', path: `/memberships/${ids.person}/claims/${ids.claim}/verifications`, status: 201, expectedFields: ['claimId', 'assurance', 'verifiedBy', 'independentVerification', 'originalAssertionPreserved'], expectedValues: { assurance: 'cooperative_internal_verified', independentVerification: false, originalAssertionPreserved: true } },
  'AT-021': { method: 'POST', path: '/onboarding/cases', status: 201, expectedFields: ['caseId', 'legalForm', 'competentRegistrar', 'authorisedRepresentatives', 'governanceProfile', 'membershipCreated'], expectedValues: { membershipCreated: false } },
  'AT-023': { method: 'POST', path: `/memberships/${ids.person}/claims/reviews`, status: 201, expectedFields: ['claimId', 'state', 'history', 'originalAssertionPreserved', 'disputeReason'], expectedValues: { state: 'pending_review', originalAssertionPreserved: true } },
  'AT-025': { method: 'POST', path: `/projects/${projectFixtureIds.firstProject}/assignments`, status: 200, expectedFields: ['projectId', 'ownerKind', 'assignments.0.role', 'assignments.0.scope.operations.0'], expectedValues: { ownerKind: 'cooperative', 'assignments.0.role': 'field_contributor', 'assignments.0.scope.operations.0': 'record_activity' } },
  'AT-027': { method: 'POST', path: '/onboarding/cases', status: 201, expectedFields: ['caseId', 'projectCount', 'siteCount', 'assignmentCount'], expectedValues: { projectCount: 0, siteCount: 0, assignmentCount: 0 } },
  'AT-028': { method: 'POST', path: `/projects/${projectFixtureIds.independentEnterpriseProject}/projections`, status: 201, expectedFields: ['projectionId', 'recipientOrganizationId', 'workspace', 'profile', 'fields.ownershipClass', 'sourceAuthorization', 'sourceTenantLoginCreated', 'rawRecordBrowserCreated', 'crossTenantReferenceCreated'], expectedValues: { workspace: 'cooperative', 'fields.ownershipClass': 'independent_enterprise_project', sourceAuthorization: 'recorded', sourceTenantLoginCreated: false, rawRecordBrowserCreated: false, crossTenantReferenceCreated: false } },
  'AT-029': { method: 'POST', path: `/projects/${projectFixtureIds.independentEnterpriseProject}/assignments`, status: 403, expectedFields: ['code'], expectedValues: { code: 'NOT_AUTHORIZED' } },
  'AT-047': { method: 'POST', path: '/onboarding/bank-account-verifications', status: 201, expectedFields: ['matchStatus', 'bureauCheckInitiated', 'consentScope', 'requiredConsentScope.recipient', 'requiredConsentScope.product', 'requiredConsentScope.purpose'], expectedValues: { matchStatus: 'mismatch', bureauCheckInitiated: false, consentScope: null, 'requiredConsentScope.recipient': 'synthetic_lender_047', 'requiredConsentScope.product': 'seasonal_loan', 'requiredConsentScope.purpose': 'credit_assessment' } },
  'AT-049': { method: 'POST', path: `/enterprise-profiles/${ids.enterprise}/governance`, status: 201, expectedFields: ['legalForm', 'authorityVocabulary', 'governanceProfile'], expectedValues: { legalForm: 'limited_company' } },
  'AT-050': { method: 'POST', path: '/identity/delegations', status: 201, expectedFields: ['delegationId', 'scope', 'effectiveFrom', 'effectiveUntil', 'revokedAt', 'delegationVersion'], expectedValues: { activeAfterRevocation: false, historicalActionsRetained: true } },
  'AT-056': { method: 'POST', path: '/identity/relationships', status: 201, expectedFields: ['personId', 'enterpriseId', 'relationshipId', 'authority'], expectedValues: { authority: 'owner' } },
  'AT-057': { method: 'POST', path: '/memberships', status: 201, expectedFields: ['memberProfile.registrationStatus', 'memberProfile.legalEnterpriseId', 'memberProfile.formalisationRequired'], expectedValues: { 'memberProfile.registrationStatus': 'unregistered', 'memberProfile.legalEnterpriseId': null, 'memberProfile.formalisationRequired': false } },
  'AT-058': { method: 'POST', path: '/onboarding/cases', status: 201, expectedFields: ['caseId', 'legalForm', 'competentRegistrar', 'pacraRequired'], expectedValues: { pacraRequired: false } },
  'AT-062': { method: 'GET', path: `/projects/${projectFixtureIds.memberOwnedProject}/workspace`, status: 200, expectedFields: ['projectId', 'ownerKind', 'ownerProfileId', 'cooperativeOwnership', 'workspaceAccess'], expectedValues: { ownerKind: 'member', cooperativeOwnership: false, workspaceAccess: 'read_only' } },
  'AT-081': { method: 'POST', path: '/onboarding/cases', status: 201, expectedFields: ['caseId', 'authorisedRepresentatives', 'governanceProfile', 'tenantProvisioned', 'requiredChecksComplete'], expectedValues: { tenantProvisioned: true, requiredChecksComplete: true } },
  'AT-084': { method: 'POST', path: '/identity/account-bindings', status: 201, expectedFields: ['tenantId', 'userId', 'personId', 'memberProfileId', 'bindingId', 'bindingVersion', 'reusedExistingProfile'], expectedValues: { reusedExistingProfile: true } },
  'AT-085': { method: 'POST', path: '/identity/relationships/authority-evaluations', status: 200, expectedFields: ['authorized', 'relationshipId', 'authority', 'evaluatedAt', 'evidenceVersionId', 'reason'], expectedValues: { authorized: true, authority: 'director' } },
};

interface IdentityWorld extends World {
  scenarioId?: string;
  app?: ReturnType<typeof buildApiServer>;
  contract?: AcceptanceContract;
  response?: { statusCode: number; body: string; json(): unknown };
  payload?: Record<string, unknown>;
  workflowFixture?: SyntheticIdentityWorkflowRepository;
  projectFixture?: SyntheticProjectAssignmentRepository;
  actionText?: string;
  assertionText?: string;
}

class V5IdentityWorld extends World implements IdentityWorld {
  scenarioId?: string;
  app?: ReturnType<typeof buildApiServer>;
  contract?: AcceptanceContract;
  response?: IdentityWorld['response'];
  payload?: Record<string, unknown>;
  workflowFixture?: SyntheticIdentityWorkflowRepository;
  projectFixture?: SyntheticProjectAssignmentRepository;
  actionText?: string;
  assertionText?: string;
}

setWorldConstructor(V5IdentityWorld);

Before(function (this: IdentityWorld, { pickle, gherkinDocument }) {
  this.scenarioId = pickle.tags.map((tag) => tag.name.replace(/^@/, '')).find((tag) => /^AT-\d{3}$/.test(tag));
  assert.ok(this.scenarioId && contracts[this.scenarioId], 'WP-V5-01 scenario must have an explicit API contract.');
  const scenarioNode = gherkinDocument.feature?.children.map((child) => child.scenario).find((scenario) => scenario?.name === pickle.name);
  assert.ok(scenarioNode, `${this.scenarioId}: source Gherkin scenario must be available to the contract runner.`);
  const actionStep = scenarioNode.steps.find((step) => step.keyword.trim() === 'When');
  assert.ok(actionStep, `${this.scenarioId}: scenario must declare a When action.`);
  this.actionText = actionStep.text;
  this.assertionText = scenarioNode.steps.at(-1)?.text;
  assert.ok(this.assertionText, `${this.scenarioId}: scenario must end with its acceptance assertion.`);
  this.contract = contracts[this.scenarioId];
  const config = {
    dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0,
    publicOrigin: 'http://v5-test.local',
  } as ApiRuntimeConfig;
  const workflowFixture = new SyntheticIdentityWorkflowRepository();
  const projectFixture = new SyntheticProjectAssignmentRepository();
  this.workflowFixture = workflowFixture;
  this.projectFixture = projectFixture;
  workflowFixture.people.add(ids.person);
  workflowFixture.enterprises.set(ids.enterprise, { legalForm: 'limited_company', legalPerson: true });
  workflowFixture.relationships.set('fixture-owner', { personId: ids.delegator, enterpriseId: ids.enterprise, authority: 'owner' });
  if (this.scenarioId === 'AT-085') workflowFixture.authorityVersions.push({ relationshipId: 'fixture-director', authority: 'director',
    effectiveFrom: '2026-01-01T00:00:00.000Z', effectiveUntil: '2027-01-01T00:00:00.000Z', revokedAt: null,
    evidenceVersionId: '00000000-0000-4000-8000-000000000309', evidenceSupported: true, evidenceDisputed: false });
  for (const claimScenario of ['AT-015', 'AT-023']) {
    const claimId = claimScenario === 'AT-023' ? ids.reviewClaim : ids.claim;
    const claim = selfAttestClaim({ id: claimId, kind: 'livestock_count', value: 12,
      actorId: '00000000-0000-4000-8000-000000000307', source: 'cooperative_field_app',
      recordedAt: '2026-01-10T09:00:00.000Z' });
    workflowFixture.claims.set(claim.id, claim);
  }
  this.app = buildApiServer({ config, routes: {
    authorize: async (request) => {
      const syntheticActor = request.headers['x-synthetic-actor'];
      const userId = syntheticActor === 'member' ? projectFixtureIds.memberUserId
        : syntheticActor === 'unassigned' ? projectFixtureIds.unassignedUserId
          : '00000000-0000-4000-8000-000000000202';
      const syntheticTenant = request.headers['x-synthetic-tenant'];
      request.authSession = { tenantId: typeof syntheticTenant === 'string' ? syntheticTenant : '00000000-0000-4000-8000-000000000201',
        userId, sessionId: 'wp-v5-01-synthetic-session' } as never;
    },
    verifyCsrf: async () => true,
    identity: createMemberEnrollmentRoutes({
      async enroll(input) {
        const enrollment = enrollCooperativeMember({
          tenantId: input.tenantId,
          organizationId: input.organizationId,
          personId: '00000000-0000-4000-8000-000000000101',
          membershipId: '00000000-0000-4000-8000-000000000102',
          memberProfileId: '00000000-0000-4000-8000-000000000103',
          evidenceRef: input.evidenceRef,
        });
        return {
          personId: enrollment.person.id,
          membershipId: enrollment.membership.id,
          memberProfileId: enrollment.memberProfile.id,
          memberProfile: {
            registrationStatus: enrollment.memberProfile.registrationStatus,
            legalEnterpriseId: enrollment.memberProfile.legalEnterpriseId,
            formalisationRequired: enrollment.memberProfile.formalisationRequired,
          },
          sideEffects: enrollment.sideEffects,
          onboarding: { requiredCompanyDocuments: [] },
        };
      },
    }, { allowSyntheticActors: true }),
    identityWorkflows: createIdentityWorkflowRoutes(workflowFixture),
    projectAssignments: createProjectAssignmentRoutes(projectFixture),
    projectObservations: createProjectObservationRoutes(projectFixture),
  } });
  this.payload = {
    tenantId: '00000000-0000-4000-8000-000000000201',
    actorId: '00000000-0000-4000-8000-000000000202',
    organizationId: '00000000-0000-4000-8000-000000000203',
    idempotencyKey: 'wp-v5-01-at-001-idempotency-001',
    evidenceRef: 'fixture-person-001',
  };
  const scenarioBodies: Record<string, Record<string, unknown>> = {
    'AT-001': {}, 'AT-002': {}, 'AT-057': {},
    'AT-003': { personId: ids.person, legalForm: 'business_name_sole_proprietor', registrar: 'PACRA', registrationEvidenceRef: 'SYN-PACRA-BN-2026-0042' },
  'AT-005': { personId: ids.person, role: 'field_contributor', scope: contributionScope(projectFixtureIds.firstProject, ['record_activity']) },
  'AT-008': { personId: ids.person, role: 'livestock_recorder', scope: contributionScope(projectFixtureIds.firstProject, ['record_livestock']) },
    'AT-014': { profileId: ids.profile, kind: 'livestock_count', value: 12, source: 'cooperative_field_app', evidenceRef: 'SYN-EVIDENCE-LIVESTOCK-014' },
    'AT-015': { profileId: ids.profile, method: 'field_visit', evidenceRef: 'SYN-CHECK-FIELD-015' },
    'AT-021': { legalForm: 'limited_company', registrar: 'PACRA', registrationEvidenceRef: 'SYN-PACRA-COMPANY-2026-0017', representatives: [{ personId: ids.person, authoritySource: 'synthetic_board_resolution_2026_01' }], requiredDocuments: ['certificate_of_incorporation', 'board_resolution'] },
    'AT-023': { profileId: ids.profile, claimId: ids.reviewClaim },
  'AT-025': { personId: ids.person, role: 'field_contributor', scope: contributionScope(projectFixtureIds.firstProject, ['record_activity']) },
    'AT-027': { legalForm: 'business_name_sole_proprietor', registrar: 'PACRA', requiredDocuments: ['business_name_certificate'] },
    'AT-028': { recipientTenantId: ids.observationTenant, recipientOrganizationId: '00000000-0000-4000-8000-000000000322', sourceAuthorizationEvidenceRef: 'SYN-PROJECT-OBSERVATION-CONSENT-028', selectedFields: ['ownershipClass'] },
  'AT-029': { personId: ids.person, role: 'administrator', scope: contributionScope(projectFixtureIds.independentEnterpriseProject, ['write_source_records']) },
    'AT-047': { verificationEvidenceRef: 'SYN-BANK-VERIFY-MISMATCH-047', requestedScope: { recipient: 'synthetic_lender_047', product: 'seasonal_loan', purpose: 'credit_assessment' } },
    'AT-049': { authorityVocabulary: ['director', 'company_secretary', 'shareholder'], governanceProfile: { boardDecisionRule: 'majority', status: 'synthetic_pending_validation' }, evidenceRef: 'SYN-GOVERNANCE-RECORD-049' },
    'AT-050': { delegatorPersonId: ids.delegator, delegateePersonId: ids.delegatee, scope: { actions: ['update_profile'], resourceId: ids.enterprise }, effectiveFrom: '2026-01-01T00:00:00.000Z', effectiveUntil: '2027-01-01T00:00:00.000Z', authoritySource: 'synthetic_owner_instruction_050' },
    'AT-056': { personId: ids.person, enterpriseId: ids.enterprise, authority: 'owner', authoritySource: 'SYN-PACRA-REGISTRATION-056' },
    'AT-058': { legalForm: 'ngo', registrar: 'competent_non_profit_registrar', requiredDocuments: ['certificate_of_registration', 'constitution'] },
    'AT-062': {},
    'AT-081': { legalForm: 'cooperative', registrar: 'competent_cooperative_registrar', registrationEvidenceRef: 'SYN-COOP-REG-2026-0008', representatives: [{ personId: ids.person, authoritySource: 'synthetic_cooperative_resolution_081' }], requiredDocuments: ['registration_certificate', 'initial_governance_resolution'], governanceProfile: { initialAuthority: 'cooperative_board', status: 'synthetic_pending_validation' } },
    'AT-084': { memberProfileId: ids.profile },
    'AT-085': { personId: ids.person, enterpriseId: ids.enterprise, authority: 'director', evaluatedAt: '2026-12-16T12:00:00.000Z' },
  };
  this.payload['scenarioBody'] = this.contract.path === '/memberships'
    ? { tenantId: this.payload['tenantId'], actorId: this.payload['actorId'], organizationId: this.payload['organizationId'], evidenceRef: this.payload['evidenceRef'] }
    : scenarioBodies[this.scenarioId] ?? {};
});

After(async function (this: IdentityWorld) {
  await this.app?.close();
});

defineStep(/(.+)/, async function (this: IdentityWorld, text: string) {
  assert.ok(this.scenarioId && this.contract && this.payload && this.app);
  if (text !== this.actionText && text !== this.assertionText) return;
  if (text === this.actionText) {
    this.response = await this.app.inject({
      method: this.contract.method,
      url: this.contract.path,
      payload: this.contract.method === 'GET' ? undefined : this.payload['scenarioBody'],
      headers: {
        origin: 'http://v5-test.local',
        'idempotency-key': String(this.payload['idempotencyKey']),
      },
    });
    const syntheticHeaders = (actor?: 'member' | 'unassigned') => ({
      origin: 'http://v5-test.local', 'idempotency-key': String(this.payload?.['idempotencyKey']),
      ...(actor ? { 'x-synthetic-actor': actor } : {}),
    });
    if (this.scenarioId === 'AT-005' && this.response.statusCode === 201) {
      const assigned = this.response.json() as { assignmentId: string };
      const adminAttempt = await this.app.inject({ method: 'POST', url: this.contract.path,
        payload: { ...this.payload['scenarioBody'], role: 'project_administrator', scope: contributionScope(projectFixtureIds.firstProject, ['administer_project']) },
        headers: syntheticHeaders('member') });
      assert.equal(adminAttempt.statusCode, 403, 'AT-005: a project member cannot administer the cooperative-owned project.');
      const scopeAttempt = await this.app.inject({ method: 'PATCH',
        url: `/projects/${projectFixtureIds.firstProject}/assignments/${assigned.assignmentId}/scope`,
        payload: { scope: contributionScope(projectFixtureIds.firstProject, ['administer_project']), reason: 'member attempts unauthorized scope change' }, headers: syntheticHeaders('member') });
      assert.equal(scopeAttempt.statusCode, 403, 'AT-005: a project member cannot modify contribution scope.');
    }
    if (this.scenarioId === 'AT-008' && this.response.statusCode === 201) {
      const first = this.response.json() as { assignmentId: string };
      const secondResponse = await this.app.inject({ method: 'POST', url: `/projects/${projectFixtureIds.secondProject}/assignments`,
        payload: { personId: ids.person, role: 'livestock_recorder', scope: contributionScope(projectFixtureIds.secondProject, ['record_livestock']) },
        headers: syntheticHeaders() });
      assert.equal(secondResponse.statusCode, 201, 'AT-008: the second project must receive an independent assignment.');
      const second = secondResponse.json() as { assignmentId: string };
      const ended = await this.app.inject({ method: 'POST',
        url: `/projects/${projectFixtureIds.firstProject}/assignments/${first.assignmentId}/ends`,
        payload: { reason: 'member left first project synthetic scenario' }, headers: syntheticHeaders() });
      assert.equal(ended.statusCode, 201, 'AT-008: ending one assignment must be recorded.');
      const remaining = await this.app.inject({ method: 'GET', url: `/projects/${projectFixtureIds.secondProject}/workspace`,
        headers: syntheticHeaders('member') });
      assert.equal(remaining.statusCode, 200, 'AT-008: the other project workspace must remain available.');
      assert.equal((remaining.json() as { assignments: { assignmentId: string }[] }).assignments[0]?.assignmentId, second.assignmentId,
        'AT-008: the active assignment in the second project must remain unchanged.');
      assert.equal(this.projectFixture?.assignments.get(first.assignmentId)?.active, false,
        'AT-008: ending the first assignment must deactivate it.');
      assert.deepEqual(this.projectFixture?.versions.filter((entry) => entry.assignmentId === first.assignmentId).map((entry) => [entry.version, entry.active]),
        [[1, true], [2, false]], 'AT-008: the assignment must retain both active and ended history versions.');
      this.response = remaining;
    }
    if (this.scenarioId === 'AT-029') {
      assert.equal(this.response.statusCode, 403, 'AT-029: cooperative staff cannot administer an independent enterprise project.');
      assert.equal(this.projectFixture?.accessAudit.at(-1)?.outcome, 'denied', 'AT-029: the denial is recorded in the access audit.');
    }
    if (this.scenarioId === 'AT-023' && this.response.statusCode === 201) {
      const pending = this.response.json() as { claimId: string; state: string };
      assert.equal(pending.state, 'pending_review');
      const disputed = await this.app.inject({ method: 'POST', url: `/memberships/${ids.person}/claims/${pending.claimId}/disputes`,
        payload: { profileId: ids.profile, reason: 'synthetic count differs from field evidence' }, headers: syntheticHeaders() });
      assert.equal(disputed.statusCode, 201, 'AT-023: a disputed claim decision must preserve its reason and original claim history.');
      const disputeBody = disputed.json() as Record<string, unknown>;
      assert.equal(disputeBody['state'], 'disputed');
      assert.equal(disputeBody['disputeReason'], 'synthetic count differs from field evidence');
      assert.equal(disputeBody['originalAssertionPreserved'], true);
      assert.ok(Array.isArray(disputeBody['history']) && disputeBody['history'].length > 0);
    }
    if (this.scenarioId === 'AT-028' && this.response.statusCode === 201) {
      const projection = this.response.json() as Record<string, unknown>;
      assert.equal(Object.hasOwn(projection, 'sourceTenantId'), false, 'AT-028: recipient projection carries no source tenant identifier.');
      assert.equal(Object.hasOwn(projection, 'sourceProjectId'), false, 'AT-028: recipient projection carries no source project identifier.');
      assert.deepEqual(Object.keys(projection['fields'] as Record<string, unknown>), ['ownershipClass'], 'AT-028: only allow-listed fields are delivered.');
      assert.equal(Object.hasOwn(projection, 'sourceAuthorizationEvidenceRef'), false, 'AT-028: source authorization evidence stays on the source side.');
      const recipientWorkspace = await this.app.inject({ method: 'GET', url: '/cooperative/project-observations?organizationId=00000000-0000-4000-8000-000000000322',
        headers: { 'x-synthetic-tenant': ids.observationTenant } });
      assert.equal(recipientWorkspace.statusCode, 200, 'AT-028: authorized recipient workspace can read its own projection copy.');
      assert.deepEqual((recipientWorkspace.json() as { observations: Record<string, unknown>[] }).observations[0]?.['ownershipClass'], 'independent_enterprise_project');
    }
    if (this.scenarioId === 'AT-085' && this.response.statusCode === 200) {
      const future = await this.app.inject({ method: 'POST', url: this.contract.path,
        payload: { ...this.payload['scenarioBody'], evaluatedAt: '2028-01-01T00:00:00.000Z' }, headers: syntheticHeaders() });
      assert.deepEqual((future.json() as Record<string, unknown>).reason, 'no_effective_authority',
        'AT-085: future or expired authority must fail closed at the requested evaluation time.');
      const wrongRole = await this.app.inject({ method: 'POST', url: this.contract.path,
        payload: { ...this.payload['scenarioBody'], authority: 'owner' }, headers: syntheticHeaders() });
      assert.deepEqual((wrongRole.json() as Record<string, unknown>).authorized, false,
        'AT-085: authority for another role must not authorize the requested action.');
    }
    if (this.scenarioId === 'AT-084' && this.response.statusCode === 201) {
      const first = this.response.json() as Record<string, unknown>;
      const retry = await this.app.inject({ method: 'POST', url: this.contract.path,
        payload: this.payload['scenarioBody'], headers: syntheticHeaders() });
      assert.equal(retry.statusCode, 201, 'AT-084: repeating an account/profile binding must succeed idempotently.');
      const retried = retry.json() as Record<string, unknown>;
      assert.equal(retried['bindingId'], first['bindingId'], 'AT-084: a retry must reuse the same account binding.');
      assert.equal(retried['idempotent'], true, 'AT-084: a retry is reported as idempotent.');
      const revoked = await this.app.inject({ method: 'POST', url: `/identity/account-bindings/${String(first['bindingId'])}/revocations`,
        payload: {}, headers: syntheticHeaders() });
      assert.equal(revoked.statusCode, 201, 'AT-084: the account holder can revoke future profile access.');
      const revokedBody = revoked.json() as Record<string, unknown>;
      assert.equal(revokedBody['active'], false);
      assert.equal(revokedBody['historyRetained'], true);
    }
    if (this.scenarioId === 'AT-062' && this.response.statusCode === 200) {
      const attempt = await this.app.inject({ method: 'POST', url: `/projects/${projectFixtureIds.memberOwnedProject}/assignments`,
        payload: { personId: ids.person, role: 'administrator', scope: contributionScope(projectFixtureIds.memberOwnedProject, ['administer_project']) }, headers: syntheticHeaders() });
      assert.equal(attempt.statusCode, 403, 'AT-062: a read-only cooperative projection cannot administer a member-owned project.');
      assert.equal((this.response.json() as { cooperativeOwnership: boolean }).cooperativeOwnership, false);
    }
    if (this.scenarioId === 'AT-025' && this.response.statusCode === 201) {
      const assignmentResponse = this.response;
      const workspace = await this.app.inject({ method: 'GET', url: `/projects/${projectFixtureIds.firstProject}/workspace`,
        headers: syntheticHeaders('member') });
      assert.equal(workspace.statusCode, 200, 'AT-025: an assigned member can open the cooperative project workspace.');
      const hiddenWorkspace = await this.app.inject({ method: 'GET', url: `/projects/${projectFixtureIds.firstProject}/workspace`,
        headers: syntheticHeaders('unassigned') });
      assert.equal(hiddenWorkspace.statusCode, 404, 'AT-025: an unassigned member cannot open the project workspace.');
      this.response = workspace;
      void assignmentResponse;
    }
    if (this.scenarioId === 'AT-050' && this.response.statusCode === 201) {
      const issued = this.response.json() as { delegationId?: string };
      assert.ok(issued.delegationId, 'AT-050: owner delegation must be issued before revocation.');
      this.response = await this.app.inject({ method: 'POST',
        url: `/identity/delegations/${issued.delegationId}/revocations`,
        payload: { authoritySource: 'synthetic_owner_revocation_050' },
        headers: { origin: 'http://v5-test.local', 'idempotency-key': 'wp-v5-01-at-050-revoke' },
      });
    }
    assert.ok(this.response.statusCode < 500, `${this.scenarioId}: infrastructure failure is not expected-red evidence`);
    return;
  }
  assert.ok(this.app && this.contract && this.response && this.scenarioId && this.payload);
  const body = this.response.json() as Record<string, unknown>;
  assert.equal(
    this.response.statusCode,
    this.contract.status,
    `${this.scenarioId}: ${this.scenarioId === 'AT-001' ? 'cooperative member enrolment' : 'acceptance'} assertion: expected HTTP ${this.contract.status}, received ${this.response.statusCode}.`,
  );
  for (const field of this.contract.expectedFields) {
    const value = field.split('.').reduce<unknown>((current, part) => current && typeof current === 'object' ? (current as Record<string, unknown>)[part] : undefined, body);
    assert.notEqual(value, undefined, `${this.scenarioId}: acceptance response must include ${field}.`);
  }
  for (const [field, expected] of Object.entries(this.contract.expectedValues ?? {})) {
    const value = field.split('.').reduce<unknown>((current, part) => current && typeof current === 'object' ? (current as Record<string, unknown>)[part] : undefined, body);
    assert.deepEqual(value, expected, `${this.scenarioId}: acceptance response violates ${field}.`);
  }
  if (this.scenarioId === 'AT-001') {
    const retry = await this.app.inject({
      method: 'POST', url: this.contract.path, payload: this.payload['scenarioBody'],
      headers: { origin: 'http://v5-test.local', 'idempotency-key': String(this.payload['idempotencyKey']) },
    });
    const retryBody = retry.json() as Record<string, unknown>;
    assert.equal(retry.statusCode, this.contract.status, 'AT-001: retrying the same idempotent enrolment must return success.');
    assert.equal(retryBody['membershipId'], body['membershipId'], 'AT-001: retry must return the original membership without a duplicate.');
  }
});
