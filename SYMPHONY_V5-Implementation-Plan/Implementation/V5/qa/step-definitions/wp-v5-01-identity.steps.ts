import assert from 'node:assert/strict';
import { After, Before, defineStep, World, setWorldConstructor } from '@cucumber/cucumber';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import { createMemberEnrollmentRoutes } from '../../../../../apps/api/src/routes/member-enrollment.js';
import { enrollCooperativeMember } from '../../../../../packages/domain/src/identity/member-operating-profile.js';
import type { ApiRuntimeConfig } from '../../../../../apps/api/src/runtime-config.js';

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
  'AT-003': { method: 'POST', path: '/enterprise-profiles', status: 201, expectedFields: ['personId', 'enterpriseId', 'legalForm', 'legalPerson', 'tenantId'], expectedValues: { legalForm: 'business_name_sole_proprietor', legalPerson: false } },
  'AT-005': { method: 'POST', path: '/memberships/person-test-001/assignments', status: 201, expectedFields: ['membershipId', 'projectId', 'assignmentId'] },
  'AT-008': { method: 'POST', path: '/memberships/person-test-001/projects', status: 201, expectedFields: ['membershipId', 'projectId'] },
  'AT-014': { method: 'POST', path: '/memberships/person-test-001/claims', status: 201, expectedFields: ['claimId', 'assurance', 'provenance.submitter', 'provenance.source', 'provenance.recordedAt', 'provenance.evidenceVersion', 'verifiedAt'], expectedValues: { assurance: 'self_attested', verifiedAt: null } },
  'AT-015': { method: 'POST', path: '/memberships/person-test-001/claims/claim-test-001/verifications', status: 201, expectedFields: ['claimId', 'assurance', 'verifiedBy', 'independentVerification', 'originalAssertionPreserved'], expectedValues: { assurance: 'cooperative_internal_verified', independentVerification: false, originalAssertionPreserved: true } },
  'AT-021': { method: 'POST', path: '/onboarding/cases', status: 201, expectedFields: ['caseId', 'legalForm', 'competentRegistrar', 'authorisedRepresentatives', 'governanceProfile', 'membershipCreated'], expectedValues: { membershipCreated: false } },
  'AT-023': { method: 'POST', path: '/memberships/person-test-001/claims/reviews', status: 201, expectedFields: ['claimId', 'state', 'history', 'originalAssertionPreserved', 'disputeReason'], expectedValues: { state: 'pending_review', originalAssertionPreserved: true } },
  'AT-025': { method: 'POST', path: '/memberships/person-test-001/projects', status: 201, expectedFields: ['membershipId', 'projectId'] },
  'AT-027': { method: 'POST', path: '/onboarding/cases', status: 201, expectedFields: ['caseId', 'projectCount', 'siteCount', 'assignmentCount'], expectedValues: { projectCount: 0, siteCount: 0, assignmentCount: 0 } },
  'AT-028': { method: 'POST', path: '/identity/relationships', status: 201, expectedFields: ['relationshipId', 'tenantId', 'authority'] },
  'AT-029': { method: 'POST', path: '/identity/delegations', status: 201, expectedFields: ['delegationId', 'scope', 'effectiveFrom', 'effectiveUntil'] },
  'AT-047': { method: 'POST', path: '/onboarding/bank-account-verifications', status: 201, expectedFields: ['matchStatus', 'bureauCheckInitiated', 'consentScope.recipient', 'consentScope.product', 'consentScope.purpose'], expectedValues: { matchStatus: 'mismatch', bureauCheckInitiated: false } },
  'AT-049': { method: 'POST', path: '/enterprise-profiles/enterprise-test-001/governance', status: 201, expectedFields: ['legalForm', 'authorityVocabulary', 'governanceProfile'], expectedValues: { legalForm: 'limited_company' } },
  'AT-050': { method: 'POST', path: '/identity/delegations', status: 201, expectedFields: ['delegationId', 'scope', 'effectiveFrom', 'effectiveUntil', 'revokedAt', 'delegationVersion'], expectedValues: { activeAfterRevocation: false, historicalActionsRetained: true } },
  'AT-056': { method: 'POST', path: '/identity/relationships', status: 201, expectedFields: ['personId', 'enterpriseId', 'relationshipId', 'authority'], expectedValues: { personId: 'person-synthetic-001', enterpriseId: 'enterprise-synthetic-001', authority: 'owner' } },
  'AT-057': { method: 'POST', path: '/memberships', status: 201, expectedFields: ['memberProfile.registrationStatus', 'memberProfile.legalEnterpriseId', 'memberProfile.formalisationRequired'], expectedValues: { 'memberProfile.registrationStatus': 'unregistered', 'memberProfile.legalEnterpriseId': null, 'memberProfile.formalisationRequired': false } },
  'AT-058': { method: 'POST', path: '/onboarding/cases', status: 201, expectedFields: ['caseId', 'legalForm', 'competentRegistrar', 'pacraRequired'], expectedValues: { pacraRequired: false } },
  'AT-062': { method: 'POST', path: '/identity/relationships', status: 201, expectedFields: ['personId', 'enterpriseId', 'relationshipId', 'projectOwnerId', 'cooperativeOwnership'], expectedValues: { projectOwnerId: 'member-operating-profile-001', cooperativeOwnership: false } },
  'AT-081': { method: 'POST', path: '/onboarding/cases', status: 201, expectedFields: ['caseId', 'representatives', 'governanceAuthority', 'tenantProvisioned', 'requiredChecksComplete'], expectedValues: { tenantProvisioned: true, requiredChecksComplete: true } },
};

interface IdentityWorld extends World {
  scenarioId?: string;
  app?: ReturnType<typeof buildApiServer>;
  contract?: AcceptanceContract;
  response?: { statusCode: number; body: string; json(): unknown };
  payload?: Record<string, unknown>;
  actionText?: string;
  assertionText?: string;
}

class V5IdentityWorld extends World implements IdentityWorld {
  scenarioId?: string;
  app?: ReturnType<typeof buildApiServer>;
  contract?: AcceptanceContract;
  response?: IdentityWorld['response'];
  payload?: Record<string, unknown>;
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
  // Exercise the production Fastify composition with synthetic identity values.
  // WP-V5-01 routes are intentionally absent from this pre-change candidate.
  this.app = buildApiServer({ config, routes: {
    authorize: async () => undefined,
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
        };
      },
    }, { allowSyntheticActors: true }),
  } });
  this.payload = {
    tenantId: '00000000-0000-4000-8000-000000000201',
    actorId: '00000000-0000-4000-8000-000000000202',
    organizationId: '00000000-0000-4000-8000-000000000203',
    idempotencyKey: 'wp-v5-01-at-001-idempotency-001',
    evidenceRef: 'fixture-person-001',
  };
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
      payload: this.contract.method === 'GET' ? undefined : {
        tenantId: this.payload['tenantId'], actorId: this.payload['actorId'],
        organizationId: this.payload['organizationId'], evidenceRef: this.payload['evidenceRef'],
      },
      headers: {
        origin: 'http://v5-test.local',
        'idempotency-key': String(this.payload['idempotencyKey']),
      },
    });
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
      method: 'POST', url: this.contract.path, payload: {
        tenantId: this.payload['tenantId'], actorId: this.payload['actorId'],
        organizationId: this.payload['organizationId'], evidenceRef: this.payload['evidenceRef'],
      },
      headers: { origin: 'http://v5-test.local', 'idempotency-key': String(this.payload['idempotencyKey']) },
    });
    const retryBody = retry.json() as Record<string, unknown>;
    assert.equal(retry.statusCode, this.contract.status, 'AT-001: retrying the same idempotent enrolment must return success.');
    assert.equal(retryBody['membershipId'], body['membershipId'], 'AT-001: retry must return the original membership without a duplicate.');
  }
});
